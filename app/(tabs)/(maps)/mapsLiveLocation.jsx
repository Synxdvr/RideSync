import React, { useState, useEffect, useRef, useContext } from "react";
import { View, Image } from "react-native";
import MapView, { Marker } from "react-native-maps";
import * as Location from "expo-location";
import LottieView from "lottie-react-native";
import { ref, set, onValue } from "firebase/database";
import { database } from "../../../lib/firebase";
import { useGlobalContext } from "../../../context/GlobalProvider";
import { DarkModeContext } from "../../../context/Darkmode";
import animations from "../../../constants/animations";
import darkModeMapStyle from "../../../constants/darkModeMap";
import { CenterButton, LiveLocHeader } from "../../../components";
import firestore from "@react-native-firebase/firestore";
import { SafeAreaView } from "react-native-safe-area-context";

const MapsLiveLocation = () => {
  const { user, loading: authLoading } = useGlobalContext();
  const { darkMode } = useContext(DarkModeContext);
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [otherUsersLocations, setOtherUsersLocations] = useState([]);
  const [profileImage, setProfileImage] = useState(null);
  const mapRef = useRef(null);

  useEffect(() => {
    if (authLoading) return;

    const fetchProfileImage = async () => {
      if (user) {
        try {
          const userDoc = await firestore()
            .collection("users")
            .doc(user.uid)
            .get();
          if (userDoc.exists) {
            const userData = userDoc.data();
            setProfileImage(userData.profileImage);
          } else {
            console.error("User document does not exist.");
          }
        } catch (error) {
          console.error("Error fetching user profile image:", error);
        }
      } else {
        console.error("User is not logged in.");
      }
    };

    fetchProfileImage();

    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        console.error("Permission to access location was denied");
        setLoading(false);
        return;
      }

      let location = await Location.getCurrentPositionAsync({});
      setLocation(location.coords);
      setLoading(false);

      Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.Highest,
          timeInterval: 10000,
          distanceInterval: 10,
        },
        (newLocation) => {
          setLocation(newLocation.coords);
          saveLocationToFirebase(newLocation.coords);
        }
      );
    })();

    const locationsRef = ref(database, "locations");
    onValue(locationsRef, async (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const locationsArray = await Promise.all(
          Object.entries(data).map(async ([userId, locationData]) => {
            const userDoc = await firestore()
              .collection("users")
              .doc(userId)
              .get();
            if (userDoc.exists) {
              const userData = userDoc.data();
              return {
                ...locationData,
                profileImage: userData.profileImage,
              };
            }
            return locationData;
          })
        );
        setOtherUsersLocations(locationsArray);
      }
    });
  }, [authLoading, user]);

  const saveLocationToFirebase = async (coords) => {
    if (!user) return;

    const userId = user.uid;
    try {
      await set(ref(database, "locations/" + userId), {
        latitude: coords.latitude,
        longitude: coords.longitude,
        timestamp: Date.now(),
      });
      console.log("Location saved successfully:", coords);
    } catch (error) {
      console.error("Error saving location:", error);
    }
  };

  if (loading || !location) {
    return (
      <View className={`flex-1 ${darkMode ? "bg-darkmode" : "bg-white"}`}>
        <View
          className={`items-center justify-center flex-1 ${
            darkMode ? "bg-darkmode" : "bg-white"
          }`}
        >
          <LottieView
            source={animations.mapsLoading}
            autoPlay
            loop
            className="w-full h-full"
          />
        </View>
      </View>
    );
  }

  return (
    <View className={`flex-1 ${darkMode ? "bg-darkmode" : "bg-white"}`}>
      <MapView
        ref={mapRef}
        className="flex-1"
        showsCompass={false}
        initialRegion={{
          latitude: location.latitude,
          longitude: location.longitude,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        }}
        customMapStyle={darkMode ? darkModeMapStyle : []}
      >
        <Marker coordinate={location}>
          {profileImage ? (
            <Image
              source={{ uri: profileImage }}
              className="w-12 h-12 rounded-full"
            />
          ) : (
            <Image
              source={require("../../../assets/images/exampleimage/1.png")}
              className="w-12 h-12 rounded-full"
            />
          )}
        </Marker>
        {otherUsersLocations.map((userLocation, index) => (
          <Marker
            key={index}
            coordinate={{
              latitude: userLocation.latitude,
              longitude: userLocation.longitude,
            }}
          >
            {userLocation.profileImage ? (
              <Image
                source={{ uri: userLocation.profileImage }}
                className="w-12 h-12 border-2 rounded-full"
              />
            ) : (
              <Image
                source={require("../../../assets/images/exampleimage/1.png")}
                className="w-12 h-12 border-2 rounded-full"
              />
            )}
          </Marker>
        ))}
      </MapView>
      <SafeAreaView className="absolute top-0 left-0 right-0 z-10">
        <LiveLocHeader darkMode={darkMode} />
      </SafeAreaView>
      <CenterButton mapRef={mapRef} location={location} darkMode={darkMode} />
    </View>
  );
};

export default MapsLiveLocation;
