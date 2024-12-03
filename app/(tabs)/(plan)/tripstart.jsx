import React, { useState, useEffect, useRef, useContext } from "react";
import { View, Image } from "react-native";
import MapView, { Marker } from "react-native-maps";
import MapViewDirections from "react-native-maps-directions";
import * as Location from "expo-location";
import LottieView from "lottie-react-native";
import { get, ref, set, onValue } from "firebase/database";
import { database } from "../../../lib/firebase";
import { useGlobalContext } from "../../../context/GlobalProvider";
import { DarkModeContext } from "../../../context/Darkmode";
import animations from "../../../constants/animations";
import darkModeMapStyle from "../../../constants/darkModeMap";
import { CenterButton, LiveLocHeader } from "../../../components";
import firestore from "@react-native-firebase/firestore";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRoute } from "@react-navigation/native";
import { getDistance } from "geolib";
import Geocoder from "react-native-geocoding";

const GOOGLE_MAPS_APIKEY = "AIzaSyBBjUZ43TPwlKJEXVZELyGV8cvybqtDUKY";

const TripStart = () => {
  const { user, loading: authLoading } = useGlobalContext();
  const { darkMode } = useContext(DarkModeContext);
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [otherUsersLocations, setOtherUsersLocations] = useState([]);
  const [currentAttractions, setCurrentAttractions] = useState([]);
  const [currentDestination, setCurrentDestination] = useState(null); // Added state for the current destination.
  const [destinationIndex, setDestinationIndex] = useState(0); // Added index to track the current attraction.
  const [distanceToDestination, setDistanceToDestination] = useState(0); // Added state for distance to destination.
  const [nextRouteReady, setNextRouteReady] = useState(false); // Added for "End Route"
  const [groupMembers, setGroupMembers] = useState([]);
  const [profileImage, setProfileImage] = useState(null);
  const mapRef = useRef(null);
  const route = useRoute();
  const { tripId } = route.params;

  //FETCH TODAYS ATTRACTIONS and GROUP MEMBER'S LOCATION
  //Fetch Attraction
  const fetchTodaysAttractions = async () => {
    try {
      const today = new Date(); // Get today's date as a Date object
      today.setHours(0, 0, 0, 0); // Set time to midnight for accurate comparison

      const tripDoc = await firestore().collection("trips").doc(tripId).get();

      if (!tripDoc.exists) {
        console.error("Trip document does not exist");
        return;
      }

      const daysSnapshot = await tripDoc.ref.collection("days").get();
      console.log("Days snapshot:", daysSnapshot.docs);

      for (const dayDoc of daysSnapshot.docs) {
        const dayData = dayDoc.data();

        // Ensure dayDate is a Firestore Timestamp before processing
        if (dayData?.dayDate && dayData.dayDate.toDate) {
          const dayDate = dayData.dayDate.toDate(); // Convert Firestore Timestamp to JavaScript Date
          dayDate.setHours(0, 0, 0, 0); // Set time to midnight for accurate comparison

          if (dayDate.getTime() === today.getTime()) {
            // Fetch today's attractions
            const attractionsSnapshot = await dayDoc.ref
              .collection("attractions")
              .get();
            const attractions = attractionsSnapshot.docs.map((doc) => ({
              id: doc.id,
              ...doc.data(),
            }));
            console.log("Today's attractions before geocoding:", attractions);

            const attractionsWithLatLng = await geocodeAddress(attractions);

            console.log(
              "Today's attractions with Lat/Lng:",
              attractionsWithLatLng
            );

            setCurrentAttractions(attractionsWithLatLng);
            break;
          }
        } else {
          console.warn("Invalid or missing dayDate:", dayData);
        }
      }
    } catch (error) {
      console.error("Error fetching today's attractions:", error.message);
    }
  };
  //Convert Address to Lat and Long
  const geocodeAddress = async (attractions) => {
    const updatedAttractions = await Promise.all(
      attractions.map(async (attraction) => {
        try {
          const response = await fetch(
            `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
              attraction.placeAddress
            )}&key=AIzaSyBBjUZ43TPwlKJEXVZELyGV8cvybqtDUKY`
          );
          const data = await response.json();

          if (data.status === "OK") {
            const location = data.results[0].geometry.location;
            return {
              ...attraction,
              latitude: location.lat,
              longitude: location.lng,
            };
          } else {
            console.warn(
              `Geocoding failed for address: ${attraction.placeAddress}, status: ${data.status}`
            );
            return attraction; // Return the original attraction if geocoding fails
          }
        } catch (error) {
          console.error(
            `Error geocoding address: ${attraction.placeAddress}`,
            error.message
          );
          return attraction; // Return the original attraction if an error occurs
        }
      })
    );

    return updatedAttractions;
  };
  //Fetch Group Members
  const fetchGroupMembers = async (groupId) => {
    if (!groupId) return;

    try {
      const membersRef = ref(database, `groupChats/${groupId}/members`);
      const snapshot = await get(membersRef);
      const memberIds = snapshot.val();

      if (Array.isArray(memberIds)) {
        const fetchedMembers = await Promise.all(
          memberIds.map(async (userId) => {
            const userDoc = await firestore()
              .collection("users")
              .doc(userId)
              .get();
            if (userDoc.exists) {
              const userData = userDoc.data();
              return {
                userId,
                userName: `${userData.firstName} ${userData.lastName}`,
                profileImage:
                  userData.profileImage || "https://via.placeholder.com/50",
              };
            }
            return { userId, userName: "Unknown User", profileImage: "" };
          })
        );
        setGroupMembers(fetchedMembers.map((member) => member.userId));
      } else {
        setGroupMembers([]);
      }
    } catch (error) {
      console.error("Error fetching group members:", error);
    }
  };
  useEffect(() => {
    console.log("tripId:", tripId);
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

    const fetchGroupChatId = async () => {
      const tripDoc = await firestore().collection("trips").doc(tripId).get();
      const groupChatId = tripDoc.data()?.groupChatId;
      await fetchGroupMembers(groupChatId);
    };

    fetchProfileImage();
    fetchGroupChatId();
    fetchTodaysAttractions();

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
          Object.entries(data)
            .filter(([userId]) => groupMembers.includes(userId)) // Filter by group members
            .map(async ([userId, locationData]) => {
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
  }, [authLoading, user, groupMembers]);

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
  //FRONTEND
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
        apikey={GOOGLE_MAPS_APIKEY}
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
        {/* Today's attractions markers */}
        {currentAttractions.map((attraction, index) => (
          <Marker
            key={attraction.id}
            coordinate={{
              latitude: attraction.latitude,
              longitude: attraction.longitude,
            }}
            title={attraction.placeName}
            description={attraction.placeAddress}
          ></Marker>
        ))}
      </MapView>
      <SafeAreaView className="absolute top-0 left-0 right-0 z-10"></SafeAreaView>
      <CenterButton mapRef={mapRef} location={location} darkMode={darkMode} />
    </View>
  );
};

export default TripStart;
