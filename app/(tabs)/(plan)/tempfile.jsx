import React, { useState, useEffect, useRef, useContext } from "react";
import { View, Image } from "react-native";
import MapView, { Marker } from "react-native-maps";
import * as Location from "expo-location";
import { getDistance } from "geolib";
import LottieView from "lottie-react-native";
import { ref, set, onValue, off } from "firebase/database";
import { database } from "../../../lib/firebase";
import { useGlobalContext } from "../../../context/GlobalProvider";
import { DarkModeContext } from "../../../context/Darkmode";
import animations from "../../../constants/animations";
import darkModeMapStyle from "../../../constants/darkModeMap";
import firestore from "@react-native-firebase/firestore";
import { SafeAreaView } from "react-native-safe-area-context";
import { CenterButton, LiveLocHeader } from "../../../components";
import { useRoute } from "@react-navigation/native";

const TripStart = () => {
  const route = useRoute();
  const { tripId } = route.params;
  const { user, loading: authLoading } = useGlobalContext();
  const { darkMode } = useContext(DarkModeContext);

  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [otherUsersLocations, setOtherUsersLocations] = useState([]);
  const [currentAttractions, setCurrentAttractions] = useState([]);
  const [profileImage, setProfileImage] = useState(null);
  const mapRef = useRef(null);

  useEffect(() => {
    console.log("tripId:", tripId);
    if (authLoading) return;

    // Fetch user profile and attractions
    fetchProfileImage();
    fetchTodaysAttractions();

    // Watch user location
    initLocationTracking();

    // Fetch other group members' locations
    fetchGroupMembersLocations();

    return () => {
      // Cleanup listeners
      cleanupListeners();
    };
  }, [authLoading]);

  const fetchProfileImage = async () => {
    if (!user) return;
    try {
      const userDoc = await firestore().collection("users").doc(user.uid).get();
      if (userDoc.exists) {
        setProfileImage(userDoc.data().profileImage);
      }
    } catch (error) {
      console.error("Error fetching profile image:", error.message);
    }
  };

  const fetchTodaysAttractions = async () => {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const tripDoc = await firestore().collection("trips").doc(tripId).get();
      if (!tripDoc.exists) {
        console.error("Trip document does not exist");
        return;
      }

      const daysSnapshot = await tripDoc.ref.collection("days").get();
      const attractionsPromises = daysSnapshot.docs.map(async (dayDoc) => {
        const dayData = dayDoc.data();
        if (dayData?.dayDate?.toDate) {
          const dayDate = dayData.dayDate.toDate();
          dayDate.setHours(0, 0, 0, 0);
          if (dayDate.getTime() === today.getTime()) {
            const attractionsSnapshot = await dayDoc.ref
              .collection("attractions")
              .get();
            return Promise.all(
              attractionsSnapshot.docs.map(async (doc) => {
                const attrData = doc.data();
                const geoData = await geocodeAddress(attrData.address);
                return {
                  id: doc.id,
                  address: attrData.address,
                  latitude: geoData.latitude,
                  longitude: geoData.longitude,
                  ...attrData,
                };
              })
            );
          }
        }
      });

      const attractionsResults = (await Promise.all(attractionsPromises))
        .flat()
        .filter(Boolean);
      console.log("Today's attractions with coordinates:", attractionsResults);
      setCurrentAttractions(attractionsResults);
    } catch (error) {
      console.error("Error fetching today's attractions:", error.message);
    }
  };

  const initLocationTracking = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        console.error("Location permission denied");
        setLoading(false);
        return;
      }

      const loc = await Location.getCurrentPositionAsync({});
      setLocation(loc.coords);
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
    } catch (error) {
      console.error("Error initializing location tracking:", error.message);
    }
  };

  const saveLocationToFirebase = async (coords) => {
    if (!user) return;
    try {
      await set(ref(database, `locations/${user.uid}`), {
        latitude: coords.latitude,
        longitude: coords.longitude,
        timestamp: Date.now(),
      });
    } catch (error) {
      console.error("Error saving location:", error.message);
    }
  };

  const fetchGroupMembersLocations = () => {
    try {
      firestore()
        .collection("trips")
        .doc(tripId)
        .get()
        .then((tripDoc) => {
          const groupChatId = tripDoc.data()?.groupChatId;
          if (!groupChatId) return;

          const membersRef = ref(database, `groupChats/${groupChatId}/members`);
          onValue(membersRef, (snapshot) => {
            const memberIds = snapshot.val();
            if (memberIds) {
              const newLocations = [];
              Object.keys(memberIds).forEach((memberId) => {
                const locRef = ref(database, `locations/${memberId}`);
                onValue(
                  locRef,
                  (locationSnapshot) => {
                    const locationData = locationSnapshot.val();
                    if (locationData?.latitude && locationData?.longitude) {
                      newLocations.push({
                        ...locationData,
                        userId: memberId,
                        profileImage: "",
                      });
                      setOtherUsersLocations([...newLocations]);
                    }
                  },
                  { onlyOnce: false } // Keep listener open for live updates
                );
              });
            }
          });
        });
    } catch (error) {
      console.error("Error fetching group members' locations:", error.message);
    }
  };

  const cleanupListeners = () => {
    // Remove all Firebase listeners to prevent memory leaks
    off(ref(database, `locations`));
  };

  const navigateToNextAttraction = (index = 0) => {
    if (!currentAttractions[index]) return;

    const attraction = currentAttractions[index];
    const distance = getDistance(location, {
      latitude: attraction.placeLatitude,
      longitude: attraction.placeLongitude,
    });

    if (distance < 50 && index + 1 < currentAttractions.length) {
      navigateToNextAttraction(index + 1);
    } else {
      mapRef.current.animateToRegion({
        latitude: attraction.placeLatitude,
        longitude: attraction.placeLongitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
    }
  };

  useEffect(() => {
    if (currentAttractions.length > 0 && location) {
      navigateToNextAttraction();
    }
  }, [currentAttractions, location]);

  if (loading || !location) {
    return (
      <View className={`flex-1 ${darkMode ? "bg-darkmode" : "bg-white"}`}>
        <View className="items-center justify-center flex-1">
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
        initialRegion={{
          latitude: location.latitude,
          longitude: location.longitude,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        }}
        customMapStyle={darkMode ? darkModeMapStyle : []}
      >
        <Marker coordinate={location}>
          <Image
            source={{ uri: profileImage || "default-profile-image-url" }}
            className="w-12 h-12 rounded-full"
          />
        </Marker>
        {otherUsersLocations.map((userLoc, idx) => (
          <Marker
            key={idx}
            coordinate={{
              latitude: userLoc.latitude,
              longitude: userLoc.longitude,
            }}
          >
            <Image
              source={{
                uri: userLoc.profileImage || "default-profile-image-url",
              }}
              className="w-12 h-12 border-2 rounded-full"
            />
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

export default TripStart;
