import React, { useState, useEffect, useContext } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Alert,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import MapView, { Marker } from "react-native-maps";
import { FontAwesome } from "@expo/vector-icons";
import { useRoute } from "@react-navigation/native";
import { DarkModeContext } from "../../../context/Darkmode";
import firestore from "@react-native-firebase/firestore";
import animations from "../../../constants/animations";
import LottieView from "lottie-react-native";
import { database } from "../../../lib/firebase";
import auth from "@react-native-firebase/auth";
import { ref, get, set } from "firebase/database";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";

const EventDetails = () => {
  const { darkMode } = useContext(DarkModeContext);
  const [eventData, setEventData] = useState(null);
  const [loading, setLoading] = useState(true);
  const route = useRoute();
  const { id } = route.params || {};
  const [joinEnabled, setJoinEnabled] = useState(true);

  const joinChat = async () => {
    console.log("Clicked");
    const userId = auth().currentUser?.uid;
    if (!userId) {
      console.error("No authenticated user found");
      return;
    }

    const groupChatId = eventData.groupChatId; // Retrieve from event data
    if (!groupChatId) {
      Alert.alert("Error", "No group chat associated with this event.");
      return;
    }

    try {
      const groupChatRef = ref(database, `groupChats/${groupChatId}`);
      const group = await get(groupChatRef);
      if (!group.exists()) {
        Alert.alert("Error", "Group chat does not exist.");
        return;
      }

      //fetch members
      const membersRef = ref(database, `groupChats/${groupChatId}/members`);
      const snapshot = await get(membersRef);
      let currentMembers = snapshot.val() || [];

      // Check if the group chat already has 10 members
      if (currentMembers.length >= 10) {
        Alert.alert("Error", "The group chat is full. Cannot join.");
        return;
      }

      // Check if the user is already a member
      if (!currentMembers.includes(userId)) {
        // Add the user to the group chat
        currentMembers.push(userId);
        await set(membersRef, currentMembers);
        Alert.alert("Success", "You have joined the Event!");
      } else {
        Alert.alert("Info", "You are already a member of this Event.");
      }
    } catch (error) {
      console.error("Error joining chat:", error);
      Alert.alert("Error", "Failed to join the chat.");
    }
  };

  const formatDate = (timestamp) => {
    if (timestamp && timestamp._seconds) {
      const date = new Date(timestamp._seconds * 1000);
      return date.toLocaleString();
    }
    return "";
  };

  const styles = StyleSheet.create({
    disabledButton: {
      backgroundColor: "#ccc", // Example gray color to indicate disabled state
    },
  });

  const fetchCoordinates = async (placeName, placeAddress) => {
    const apiKey = "AIzaSyDEtkGrhMIGQ8e5ZA-XzamXV-mKH6_HFbs";
    const query = encodeURIComponent(placeName || placeAddress);
    const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${query}&key=${apiKey}`;

    try {
      const response = await fetch(url);
      const data = await response.json();

      if (data.results && data.results.length > 0) {
        const location = data.results[0].geometry.location;
        return {
          latitude: location.lat,
          longitude: location.lng,
        };
      } else {
        console.error("No results found for geocoding query:", query);
      }
    } catch (error) {
      console.error("Error fetching coordinates from Google Maps API:", error);
    }

    return null;
  };

  useEffect(() => {
    if (id) {
      const fetchEventDetails = async () => {
        try {
          const eventDoc = await firestore().collection("trips").doc(id).get();
          if (eventDoc.exists) {
            const data = eventDoc.data();
            if (data.isEvent) {
              const eventStartDate = new Date(data.startDate.seconds * 1000);
              const currentDate = new Date();

              const oneHourBeforeEvent = new Date(
                eventStartDate.getTime() - 60 * 60 * 1000
              );
              if (currentDate >= oneHourBeforeEvent) {
                setJoinEnabled(false);
              }

              const daysSnapshot = await firestore()
                .collection("trips")
                .doc(id)
                .collection("days")
                .orderBy("dayDate", "asc")
                .get();

              let firstPlace = "No places found on Day 1";
              let lastPlace = "No places found on the last day";
              let firstPlaceLocation = null;

              if (!daysSnapshot.empty) {
                const firstDayDoc = daysSnapshot.docs[0];
                const firstAttractionSnapshot = await firestore()
                  .collection("trips")
                  .doc(id)
                  .collection("days")
                  .doc(firstDayDoc.id)
                  .collection("attractions")
                  .orderBy("createdAt", "asc")
                  .limit(1)
                  .get();

                if (firstAttractionSnapshot.docs.length > 0) {
                  const firstAttraction =
                    firstAttractionSnapshot.docs[0].data();
                  firstPlace = firstAttraction.placeName;

                  // Check if latitude and longitude exist and are valid
                  if (
                    firstAttraction.latitude !== undefined &&
                    firstAttraction.longitude !== undefined &&
                    !isNaN(parseFloat(firstAttraction.latitude)) &&
                    !isNaN(parseFloat(firstAttraction.longitude))
                  ) {
                    firstPlaceLocation = {
                      latitude: parseFloat(firstAttraction.latitude),
                      longitude: parseFloat(firstAttraction.longitude),
                    };
                  } else {
                    console.warn(
                      "Missing latitude/longitude for the first place. Attempting to fetch from Google Maps API."
                    );
                    firstPlaceLocation = await fetchCoordinates(
                      firstAttraction.placeName,
                      firstAttraction.placeAddress
                    );
                  }
                }

                const lastDayDoc =
                  daysSnapshot.docs[daysSnapshot.docs.length - 1];
                const lastAttractionSnapshot = await firestore()
                  .collection("trips")
                  .doc(id)
                  .collection("days")
                  .doc(lastDayDoc.id)
                  .collection("attractions")
                  .orderBy("createdAt", "desc")
                  .limit(1)
                  .get();
                lastPlace =
                  lastAttractionSnapshot.docs.length > 0
                    ? lastAttractionSnapshot.docs[0].data().placeName
                    : "No places found on the last day";
              }

              setEventData({
                ...data,
                date: formatDate(data.date),
                image: { uri: data.image },
                firstPlace,
                lastPlace,
                groupChatId: data.groupChatId,
                location: firstPlaceLocation || {
                  latitude: 14.5995, // Default to Manila, Philippines
                  longitude: 120.9842,
                  latitudeDelta: 0.05,
                  longitudeDelta: 0.05,
                },
              });
            }
          }
          setLoading(false);
        } catch (error) {
          console.error("Error fetching event details:", error.message);
          setLoading(false);
        }
      };

      fetchEventDetails();
    } else {
      console.error("No event ID found in params");
      setLoading(false);
    }
  }, [id]);

  if (loading) {
    return (
      <SafeAreaView
        className={`items-center justify-center flex-1 bg-white-100 ${
          darkMode ? "bg-darkmode" : "bg-white"
        }`}
      >
        <LottieView
          source={animations.loading}
          autoPlay
          loop
          className="self-center w-full h-full"
        />
      </SafeAreaView>
    );
  }

  if (!eventData) {
    return (
      <SafeAreaView className="items-center justify-center flex-1 bg-white-100">
        <Text>No event found</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className={`flex-1 ${darkMode ? "bg-darkmode" : "bg-white"}`}>
      <ScrollView className={`flex-1 ${darkMode ? "bg-darkmode" : "bg-white"}`}>
        <View className="w-full h-64 rounded-lg">
          {eventData.image && eventData.image.uri ? (
            <Image
              source={eventData.image}
              className="object-cover w-full h-full"
              accessibilityLabel="Event Image"
            />
          ) : (
            <View className="flex items-center justify-center w-full h-64 bg-gray-300 rounded-lg">
              <MaterialIcons
                name="image-not-supported"
                size={24}
                color="black"
              />
              <Text className="text-gray-600">No Image Available</Text>
            </View>
          )}
        </View>

        {/* Event Info Section */}
        <View className="p-4 mx-3 mt-7">
          <Text
            className={`mt-4 text-2xl font-sbold ${
              darkMode ? "text-darkmode-lightblue" : "text-black"
            }`}
          >
            {eventData.tripName}
          </Text>
          <View className="h-0.5 bg-gray-300 my-1" />
          <Text
            className={`mt-1 font-sregular ${
              darkMode ? "text-white" : "text-gray-700"
            }`}
          >
            {eventData.description}
          </Text>
          <View className="h-0.5 bg-gray-300 my-1" />
          <View className="flex-row items-center mt-1">
            <Text
              className={`font-sregular ${
                darkMode ? "text-darkmode-lightgreen" : "text-primary"
              }`}
            >
              {eventData.date}
            </Text>
            {eventData.attending && (
              <View className="flex-row items-center px-2 py-1 ml-2 bg-gray-200 rounded-full">
                <FontAwesome name="check" size={16} color="green" />
                <Text className="ml-1 text-green-600">Attending</Text>
              </View>
            )}
          </View>
          <Text
            className={`mt-2 font-sregular ${
              darkMode ? "text-white" : "text-gray-500"
            }`}
          >
            First Place: {eventData.firstPlace}
          </Text>
          <Text
            className={`mt-2 font-sregular ${
              darkMode ? "text-white" : "text-gray-500"
            }`}
          >
            Last Place: {eventData.lastPlace}
          </Text>
          <Text
            className={`mt-4 font-sregular ${
              darkMode ? "text-darkmode-lightred" : "text-red-500"
            }`}
          >
            Note: You cannot join this event starting 1 hour before its
            scheduled start time.
          </Text>
        </View>
        <View className="items-center mt-4 h-28">
          <View className="w-[87%] border-2 border-primary rounded-lg overflow-hidden">
            <MapView
              style={{ width: "100%", height: "100%" }}
              initialRegion={{
                latitude: eventData.location.latitude,
                longitude: eventData.location.longitude,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
              }}
            >
              {eventData.location.latitude !== 0 &&
                eventData.location.longitude !== 0 && (
                  <Marker
                    coordinate={{
                      latitude: eventData.location.latitude,
                      longitude: eventData.location.longitude,
                    }}
                    title={eventData.firstPlace}
                  />
                )}
            </MapView>
          </View>
        </View>
        <View className="flex-row justify-around mx-2 mt-10">
          <TouchableOpacity
            className="bg-primary px-16 py-0.5 rounded-full justify-center"
            onPress={joinChat}
            disabled={!joinEnabled} // Disable button based on joinEnabled state
            style={!joinEnabled ? styles.disabledButton : {}}
          >
            <Text className="text-lg text-white font-sbold">Join</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default EventDetails;
