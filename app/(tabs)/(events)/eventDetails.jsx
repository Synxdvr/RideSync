import React, { useState, useEffect, useContext } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import MapView, { Marker } from "react-native-maps";
import { FontAwesome } from "@expo/vector-icons";
import { useRoute } from "@react-navigation/native";
import { DarkModeContext } from "../../../context/Darkmode";
import firestore from "@react-native-firebase/firestore";
import animations from "../../../constants/animations";
import LottieView from "lottie-react-native";

const EventDetails = () => {
  const { darkMode } = useContext(DarkModeContext);
  const [eventData, setEventData] = useState(null);
  const [loading, setLoading] = useState(true);
  const route = useRoute();
  const { id } = route.params || {};

  const formatDate = (timestamp) => {
    if (timestamp && timestamp._seconds) {
      const date = new Date(timestamp._seconds * 1000);
      return date.toLocaleString();
    }
    return "";
  };

  useEffect(() => {
    if (id) {
      const fetchEventDetails = async () => {
        try {
          const eventDoc = await firestore().collection("trips").doc(id).get();
          if (eventDoc.exists) {
            const data = eventDoc.data();
            if (data.isEvent) {
              // Fetch first and last places
              const daysSnapshot = await firestore()
                .collection("trips")
                .doc(id)
                .collection("days")
                .orderBy("dayDate", "asc")
                .get();

              let firstPlace = "No places found on Day 1";
              let lastPlace = "No places found on the last day";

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
                firstPlace =
                  firstAttractionSnapshot.docs.length > 0
                    ? firstAttractionSnapshot.docs[0].data().placeName
                    : "No places found on Day 1";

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
                image: data.image ? { uri: data.image } : eventImage,
                firstPlace,
                lastPlace,
                location: data.location || {
                  latitude: 0,
                  longitude: 0,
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
          <Image
            source={eventData.image}
            className="object-cover w-full h-full"
          />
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
        </View>

        <View className="items-center mt-4 h-28">
          <View className="w-[87%] border-2 border-primary rounded-lg overflow-hidden">
            <MapView
              style={{ width: "100%", height: "100%" }}
              initialRegion={{
                latitude: eventData.location.latitude,
                longitude: eventData.location.longitude,
                latitudeDelta: eventData.location.latitudeDelta || 0.05,
                longitudeDelta: eventData.location.longitudeDelta || 0.05,
              }}
            />
          </View>
        </View>
        <View className="flex-row justify-around mx-2 mt-10">
          <TouchableOpacity className="bg-primary px-16 py-0.5 rounded-full justify-center">
            <Text className="text-lg text-white font-sbold">Join</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default EventDetails;
