import React, { useState, useEffect, useContext } from "react";
import { View, Text, FlatList, ActivityIndicator } from "react-native";
import firestore from "@react-native-firebase/firestore";
import { DarkModeContext } from "../../../context/Darkmode";
import { useRoute } from "@react-navigation/native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSearchParams } from "expo-router";

const list = () => {
  const route = useRoute();
  const { tripId } = route.params || {}; // Access tripId from route params
  const { darkMode } = useContext(DarkModeContext);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log("Received tripId in List:", tripId);
    if (tripId) fetchLocations();
  }, [tripId]);

  const fetchLocations = async () => {
    try {
      const daysSnapshot = await firestore()
        .collection("trips")
        .doc(tripId)
        .collection("days")
        .orderBy("dayNumber")
        .get();

      const locationsData = [];

      for (const dayDoc of daysSnapshot.docs) {
        const dayData = dayDoc.data();
        const attractionsSnapshot = await firestore()
          .collection("trips")
          .doc(tripId)
          .collection("days")
          .doc(dayDoc.id)
          .collection("attractions")
          .get();

        const attractions = attractionsSnapshot.docs.map((attractionDoc) => ({
          id: attractionDoc.id,
          ...attractionDoc.data(),
        }));

        locationsData.push({
          dayId: dayDoc.id,
          dayDate: dayData.dayDate?.toDate(),
          dayNumber: dayData.dayNumber,
          attractions,
        });
      }

      setLocations(locationsData);
    } catch (error) {
      console.error("Error fetching locations:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" color={darkMode ? "#fff" : "#000"} />
      </View>
    );
  }

  const renderAttraction = ({ item }) => (
    <View className="flex-row items-center justify-between p-4 mb-2 rounded-lg bg-gray-200">
      <View>
        <Text
          className={`font-sbold ${darkMode ? "text-white" : "text-black"}`}
        >
          {item.placeName}
        </Text>
        <Text
          className={`font-smedium ${darkMode ? "text-gray-400" : "text-gray-600"}`}
        >
          Address: {item.placeAddress}
        </Text>
      </View>
    </View>
  );

  const renderDay = ({ item }) => (
    <View className="mb-4">
      <View className="p-4 bg-primary rounded-t-lg">
        <Text className="text-white font-sbold">
          Day {item.dayNumber} -{" "}
          {item.dayDate ? item.dayDate.toDateString() : "No date"}
        </Text>
      </View>
      <FlatList
        data={item.attractions}
        renderItem={renderAttraction}
        keyExtractor={(attraction) => attraction.id}
        className={`rounded-b-lg ${darkMode ? "bg-darkmode-lightgray" : "bg-white"}`}
      />
    </View>
  );

  return (
    <SafeAreaView
      className={`flex-1 px-4 ${darkMode ? "bg-darkmode" : "bg-white"}`}
    >
      <FlatList
        data={locations}
        renderItem={renderDay}
        keyExtractor={(item) => item.dayId}
        ListEmptyComponent={() => (
          <Text className="text-center text-gray-500">
            No locations planned for this trip.
          </Text>
        )}
      />
    </SafeAreaView>
  );
};

export default list;
