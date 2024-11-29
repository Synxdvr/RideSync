import React, { useEffect, useState, useContext, useMemo, useRef } from "react";
import { router, useLocalSearchParams } from "expo-router";
import * as Location from "expo-location";
import MapView, { Marker } from "react-native-maps";
import MapViewDirections from "react-native-maps-directions";
import darkModeMapStyle from "../../../constants/darkModeMap";
import { DarkModeContext } from "../../../context/Darkmode";
import animations from "../../../constants/animations";
import LottieView from "lottie-react-native";
import { TouchableOpacity, Text, View } from "react-native";
import auth from "@react-native-firebase/auth";
import { database } from "../../../lib/firebase";
import { ref, push } from "firebase/database";
import firestore from "@react-native-firebase/firestore";

const GOOGLE_MAPS_APIKEY = "AIzaSyBBjUZ43TPwlKJEXVZELyGV8cvybqtDUKY";

const PreviewMap = () => {
  const { darkMode } = useContext(DarkModeContext);
  const { attractions, tripName, tripImage, tripStart } =
    useLocalSearchParams();
  const parsedAttractions = JSON.parse(attractions);
  const [locations, setLocations] = useState([]);
  const [initialRegion, setInitialRegion] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [tripId, setTripId] = useState(null);

  const fetchTripIdFromFirestore = async (tripName, userId, tripStart) => {
    try {
      const tripQuery = await firestore()
        .collection("trips")
        .where("tripName", "==", tripName)
        .where("userId", "==", userId)
        .where("startDate", "==", tripStart)
        .limit(1)
        .get();

      if (!tripQuery.empty) {
        const tripDoc = tripQuery.docs[0];
        return tripDoc.id;
      } else {
        console.error("No trip found with the specified name and userId.");
        return null;
      }
    } catch (error) {
      console.error("Error fetching tripId from Firestore:", error);
      return null;
    }
  };

  // Fetch tripId
  useEffect(() => {
    const fetchTripId = async () => {
      const userId = auth().currentUser?.uid;
      if (!userId) {
        console.error("No authenticated user found");
        return;
      }

      const id = await fetchTripIdFromFirestore(tripName, userId);
      setTripId(id);
    };

    fetchTripId();
  }, [tripName]);

  useEffect(() => {
    const fetchLatLng = async () => {
      try {
        const locationPromises = parsedAttractions.map(async (attraction) => {
          const geocode = await Location.geocodeAsync(attraction.address);
          if (geocode.length > 0) {
            return {
              ...attraction,
              latitude: geocode[0].latitude,
              longitude: geocode[0].longitude,
            };
          }
          return attraction;
        });

        const locationsWithLatLng = await Promise.all(locationPromises);
        setLocations(locationsWithLatLng);

        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
          console.error("Permission to access location was denied");
          return;
        }

        const userLocation = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Highest,
        });
        setUserLocation({
          latitude: userLocation.coords.latitude,
          longitude: userLocation.coords.longitude,
        });

        const allLocations = [
          ...locationsWithLatLng,
          {
            name: "User Location",
            latitude: userLocation.coords.latitude,
            longitude: userLocation.coords.longitude,
          },
        ];

        const latitudes = allLocations.map((loc) => loc.latitude);
        const longitudes = allLocations.map((loc) => loc.longitude);

        const minLat = Math.min(...latitudes);
        const maxLat = Math.max(...latitudes);
        const minLng = Math.min(...longitudes);
        const maxLng = Math.max(...longitudes);

        const latitudeDelta = maxLat - minLat + 0.05;
        const longitudeDelta = maxLng - minLng + 0.05;

        setInitialRegion({
          latitude: (minLat + maxLat) / 2,
          longitude: (minLng + maxLng) / 2,
          latitudeDelta,
          longitudeDelta,
        });
      } catch (error) {
        console.error("Error fetching location data:", error);
      }
    };

    fetchLatLng();
  }, [parsedAttractions]);

  useEffect(() => {
    let locationSubscription;
    const startLocationUpdates = async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
          console.error("Permission to access location was denied");
          return;
        }

        locationSubscription = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.Highest,
            timeInterval: 10000,
            distanceInterval: 50,
          },
          (newLocation) => {
            setUserLocation({
              latitude: newLocation.coords.latitude,
              longitude: newLocation.coords.longitude,
            });
          }
        );
      } catch (error) {
        console.error("Error starting location updates:", error);
      }
    };

    startLocationUpdates();

    return () => {
      if (locationSubscription) {
        locationSubscription.remove();
      }
    };
  }, []);

  const handleDone = async () => {
    if (!tripName) {
      console.error("Trip Name is missing");
      return;
    }

    const userId = auth().currentUser?.uid;
    if (!userId) {
      console.error("No authenticated user found");
      return;
    }

    try {
      const groupChatRef = ref(database, "groupChats/");
      const newGroupChat = {
        groupName: tripName,
        members: [userId],
        tripId: tripId,
      };

      // Only include the image if it exists
      if (tripImage) {
        newGroupChat.groupImg = tripImage;
      }

      await push(groupChatRef, newGroupChat);

      console.log("Group chat created successfully!");
      router.replace("plan");
    } catch (error) {
      console.error("Error creating group chat:", error);
    }
  };

  const mapStyle = useMemo(
    () => `flex-1 ${darkMode ? "bg-darkmode" : "bg-white"}`,
    [darkMode]
  );

  if (!initialRegion) {
    return (
      <LottieView
        source={animations.mapsLoading}
        autoPlay
        loop
        className={`self-center w-full h-full ${darkMode ? "bg-darkmode" : "bg-white"}`}
      />
    );
  }

  const strokeColors = ["lightblue", "purple", "orange", "pink"];

  return (
    <View className={mapStyle}>
      <MapView
        className={mapStyle}
        initialRegion={initialRegion}
        customMapStyle={darkMode ? darkModeMapStyle : []}
        showsUserLocation={true}
        showsCompass={false}
        showsMyLocationButton={false}
      >
        {userLocation &&
          locations.map(
            (location, index) =>
              location.latitude &&
              location.longitude && (
                <Marker
                  key={index}
                  coordinate={{
                    latitude: location.latitude,
                    longitude: location.longitude,
                  }}
                  title={location.name}
                />
              )
          )}
        {userLocation && locations.length > 0 && (
          <MapViewDirections
            origin={userLocation}
            region="ph"
            precision="high"
            timePrecision="now"
            destination={{
              latitude: locations[0].latitude,
              longitude: locations[0].longitude,
            }}
            apikey={GOOGLE_MAPS_APIKEY}
            strokeWidth={3}
            strokeColor={strokeColors[0 % strokeColors.length]}
          />
        )}
        {locations.map((location, index) => {
          if (index < locations.length - 1) {
            return (
              <MapViewDirections
                key={index}
                region="ph"
                precision="high"
                timePrecision="now"
                origin={{
                  latitude: location.latitude,
                  longitude: location.longitude,
                }}
                destination={{
                  latitude: locations[index + 1].latitude,
                  longitude: locations[index + 1].longitude,
                }}
                apikey={GOOGLE_MAPS_APIKEY}
                strokeWidth={3}
                strokeColor={strokeColors[(index + 1) % strokeColors.length]}
              />
            );
          }
          return null;
        })}
      </MapView>
      <View className="absolute bottom-0 items-center w-full p-4">
        <TouchableOpacity
          className="absolute p-4 px-10 bg-blue-500 rounded-full bottom-5"
          onPress={handleDone}
        >
          <Text className="font-bold text-white">Done</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default PreviewMap;
