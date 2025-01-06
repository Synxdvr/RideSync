import React, { useState, useEffect, useRef, useContext } from "react";
import { View, Image, StyleSheet, Alert } from "react-native";
import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";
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
import { useRoute, useNavigation } from "@react-navigation/native";
import { getDistance } from "geolib";
import Geocoder from "react-native-geocoding";
import NavDrawer2 from "../../../components/NavDrawer2";
import TurnDrawer from "../../../components/TurnDrawer";
import NavCenterButton from "../../../components/NavCenterButton";

const GOOGLE_MAPS_APIKEY = "AIzaSyD7OxGrkDKkqvXqjM_bYUp8MfGu81iuyI4";

const TripStart = () => {
  const { user, loading: authLoading } = useGlobalContext();
  const { darkMode } = useContext(DarkModeContext);
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [otherUsersLocations, setOtherUsersLocations] = useState([]);
  const [currentAttractions, setCurrentAttractions] = useState([]);
  const [currentDestination, setCurrentDestination] = useState(null); // Added state for the current destination.
  const [destinationIndex, setDestinationIndex] = useState(0); // Index for navigation
  const [distanceToDestination, setDistanceToDestination] = useState(0);
  const [duration, setDuration] = useState(""); // Duration to the next attraction
  const [eta, setEta] = useState(""); // ETA for the next attraction
  const [profileImage, setProfileImage] = useState(null);
  const [groupMembers, setGroupMembers] = useState([]);
  const [routeWaypoints, setRouteWaypoints] = useState([]); // For checkpoints
  const [region, setRegion] = useState(null); // Region for the map
  const [strokeWidth, setStrokeWidth] = useState(6); // Default stroke width
  const [heading, setHeading] = useState(0); // Heading for the user's current direction
  const [isTripPlannedForToday, setIsTripPlannedForToday] = useState(false);
  const navigation = useNavigation(); // Instantiate navigation using the hook

  const mapRef = useRef(null);
  const route = useRoute();
  const { tripId } = route.params;

  //FETCH TODAYS ATTRACTIONS and GROUP MEMBER'S LOCATION
  //Convert Address to Lat and Long
  const geocodeAddress = async (attractions) => {
    const updatedAttractions = await Promise.all(
      attractions.map(async (attraction) => {
        try {
          const response = await fetch(
            `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
              attraction.placeAddress
            )}&key=AIzaSyD7OxGrkDKkqvXqjM_bYUp8MfGu81iuyI4`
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
      let tripFound = false; // Flag to check if there's a trip planned for today
      console.log("Days snapshot:", daysSnapshot.docs);

      for (const dayDoc of daysSnapshot.docs) {
        const dayData = dayDoc.data();

        // Ensure dayDate is a Firestore Timestamp before processing
        if (dayData?.dayDate && dayData.dayDate.toDate) {
          const dayDate = dayData.dayDate.toDate(); // Convert Firestore Timestamp to JavaScript Date
          dayDate.setHours(0, 0, 0, 0); // Set time to midnight for accurate comparison

          if (dayDate.getTime() === today.getTime()) {
            const attractionsSnapshot = await dayDoc.ref
              .collection("attractions")
              .get();
            if (!attractionsSnapshot.empty) {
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
              prepareNavigationRoute(attractionsWithLatLng);
              tripFound = true;
              break;
            } else {
              console.warn("No attractions available for today.");
            }
          }
        } else {
          console.warn("Invalid or missing dayDate:", dayData);
        }
      }

      if (!tripFound) {
        Alert.alert("No trip or attractions found for today");
        navigation.goBack(); // Use navigation.goBack() to return to the previous screen
      }
    } catch (error) {
      console.error("Error fetching today's attractions:", error.message);
    }
  };

  //Calculate ETA
  const calculateEta = (duration) => {
    const now = new Date();
    now.setMinutes(now.getMinutes() + Math.round(duration));
    return now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };
  //Format Duration
  const formatDuration = (duration) => {
    const roundedDuration = Math.round(duration);
    if (roundedDuration >= 60) {
      const hours = Math.floor(roundedDuration / 60);
      const minutes = roundedDuration % 60;
      return `${hours} hr ${minutes} min`;
    }
    return `${roundedDuration} min`;
  };

  //Define Navigation
  const prepareNavigationRoute = (attractions) => {
    if (attractions.length >= 2) {
      const lastAttraction = attractions[attractions.length - 1];

      // Validate latitude and longitude
      if (
        lastAttraction &&
        lastAttraction.latitude &&
        lastAttraction.longitude
      ) {
        setCurrentDestination({
          latitude: lastAttraction.latitude,
          longitude: lastAttraction.longitude,
        }); // Set final destination
      } else {
        console.error("Invalid destination latitude or longitude");
      }

      const waypoints = attractions.slice(0, -1).map((checkpoint) => ({
        latitude: checkpoint.latitude,
        longitude: checkpoint.longitude,
      }));
      setRouteWaypoints(waypoints); // Save checkpoints (waypoints)
    } else if (attractions.length === 1) {
      const attraction = attractions[0];
      if (attraction && attraction.latitude && attraction.longitude) {
        setCurrentDestination({
          latitude: attraction.latitude,
          longitude: attraction.longitude,
        }); // Set destination when only one attraction
        setRouteWaypoints([]); // No waypoints needed
      } else {
        console.error("Invalid attraction latitude or longitude");
      }
    } else {
      console.error("No attractions provided");
    }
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

  //Handle Region Change
  const handleRegionChangeComplete = (newRegion) => {
    // Calculate the zoom level based on longitudeDelta
    const zoomLevel = Math.log2(
      360 * (newRegion.width / 256 / newRegion.longitudeDelta)
    );

    // Adjust the stroke width based on the zoom level
    if (zoomLevel > 15) {
      setStrokeWidth(20); // Wider line for closer zoom
    } else {
      setStrokeWidth(5); // Narrower line for distant zoom
    }
  };

  const initializeAndWatchLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        console.error("Permission to access location was denied");
        setLoading(false);
        return;
      }

      // Get current location
      let location = await Location.getCurrentPositionAsync({});
      setLocation(location.coords);

      const initialRegion = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        latitudeDelta: 0.01, // Adjust for zoom level
        longitudeDelta: 0.01,
      };
      setRegion(initialRegion);

      // Animate camera if mapRef is available
      if (mapRef.current) {
        mapRef.current.animateCamera({
          center: {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          },
          pitch: 50,
          heading: location.coords.heading || 0,
          altitude: 1000,
          zoom: 18,
        });
      }

      setLoading(false);

      // Start watching location

      await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.Highest,
          timeInterval: 10000,
          distanceInterval: 10,
        },
        (newLocation) => {
          setLocation(newLocation.coords);
          saveLocationToFirebase(newLocation.coords);

          if (mapRef.current) {
            mapRef.current.animateCamera({
              center: {
                latitude: newLocation.coords.latitude,
                longitude: newLocation.coords.longitude,
              },
              heading: newLocation.coords.heading || 0,
              pitch: 50,
              zoom: 18,
            });
          }
        }
      );
    } catch (error) {
      console.error("Error initializing and watching location:", error);
      setLoading(false);
    }
  };

  const fetchGroupChatId = async () => {
    const tripDoc = await firestore().collection("trips").doc(tripId).get();
    const groupChatId = tripDoc.data()?.groupChatId;
    await fetchGroupMembers(groupChatId);
  };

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

  useEffect(() => {
    if (authLoading) return;

    const initialize = async () => {
      await fetchProfileImage();
      await fetchGroupChatId();
      await fetchTodaysAttractions();
      initializeAndWatchLocation();
    };

    initialize();
  }, [authLoading]);

  useEffect(() => {
    if (!location) return;

    const locationsRef = ref(database, "locations");

    const unsubscribe = onValue(locationsRef, async (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const locationsArray = await Promise.all(
          Object.entries(data)
            .filter(([userId]) => groupMembers.includes(userId))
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

    return () => unsubscribe();
  }, [location, groupMembers]);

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
      {/* New Stuff */}
      <>
        <MapView
          style={{ ...StyleSheet.absoluteFillObject }}
          ref={mapRef}
          provider={PROVIDER_GOOGLE}
          initialRegion={region}
          showsUserLocation={true}
          showsMyLocationButton={false}
          rotateEnabled={true}
          showsCompass={false}
          pitchEnabled={false}
          heading={heading}
          customMapStyle={darkMode ? darkModeMapStyle : []}
          onRegionChangeComplete={handleRegionChangeComplete}
        >
          {/* Self markers */}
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
          {/* Group member markers */}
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
          {currentDestination &&
            currentDestination.latitude &&
            currentDestination.longitude && (
              <MapViewDirections
                origin={{
                  latitude: location.latitude,
                  longitude: location.longitude,
                }}
                destination={{
                  latitude: currentDestination.latitude,
                  longitude: currentDestination.longitude,
                }}
                waypoints={routeWaypoints} // Use checkpoints as waypoints
                apikey={GOOGLE_MAPS_APIKEY}
                strokeWidth={strokeWidth}
                strokeColor="blue"
                onReady={(result) => {
                  setDistanceToDestination(result.distance);
                  setDuration(formatDuration(result.duration));
                  setEta(calculateEta(result.duration));
                }}
                onEnd={() => console.log("Navigation complete!")}
              />
            )}
        </MapView>
        <NavDrawer2
          distance={distanceToDestination}
          duration={duration}
          eta={eta}
        />
        <TurnDrawer
          origin={region}
          destination={
            currentDestination &&
            currentDestination.latitude &&
            currentDestination.longitude
              ? {
                  latitude: currentDestination.latitude,
                  longitude: currentDestination.longitude,
                }
              : null // Or handle invalid data gracefully
          }
        />
        <NavCenterButton
          mapRef={mapRef}
          location={region}
          darkMode={darkMode}
        />
      </>
    </View>
  );
};

export default TripStart;
