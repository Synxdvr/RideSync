import React, { useState, useEffect, useContext } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import { DarkModeContext } from "../../../context/Darkmode";
import firestore from "@react-native-firebase/firestore";
import { useRoute } from "@react-navigation/native";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import NetInfo from "@react-native-community/netinfo";

const List = () => {
  const { darkMode } = useContext(DarkModeContext);
  const route = useRoute();
  const { tripId } = route.params || {};
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentDay, setCurrentDay] = useState(1);
  const navigation = useNavigation();

  useEffect(() => {
    if (tripId) fetchLocations();
  }, [tripId]);

  const fetchLocations = async () => {
    try {
      const netInfo = await NetInfo.fetch();
      if (!netInfo.isConnected) {
        // Load offline trip details from AsyncStorage
        const offlineTrips =
          JSON.parse(await AsyncStorage.getItem("offlineTrips")) || {};
        const offlineTrip = offlineTrips[tripId];
        if (offlineTrip) {
          const updatedDays = offlineTrip.days.map((day) => ({
            ...day,
            dayDate: day.dayDate ? new Date(day.dayDate) : null, // Ensure dayDate is a Date object
          }));
          setLocations(updatedDays);
        } else {
          console.warn("Trip not found in offline storage.");
        }
      } else {
        // Fetch trip details from Firestore
        const daysSnapshot = await firestore()
          .collection("trips")
          .doc(tripId)
          .collection("days")
          .orderBy("dayNumber")
          .get();

        const locationsData = [];
        for (const dayDoc of daysSnapshot.docs) {
          const dayData = dayDoc.data();
          const attractionsSnapshot = await dayDoc.ref
            .collection("attractions")
            .get();

          const attractions = attractionsSnapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }));

          locationsData.push({
            dayId: dayDoc.id,
            dayDate: dayData.dayDate?.toDate() || null, // Ensure dayDate is a Date object or null
            dayNumber: dayData.dayNumber,
            attractions,
          });
        }
        setLocations(locationsData);
      }
    } catch (error) {
      console.error("Error fetching locations:", error);
    } finally {
      setLoading(false);
    }
  };

  const goToTripStart = () => {
    console.log("Navigating to List screen with tripId:", tripId);
    navigation.navigate("tripstart", { tripId }); // Use the name of your List route
  };

  const renderDayNavigation = () => (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      className="mb-4 flex-row"
    >
      {locations.map((day) => (
        <TouchableOpacity
          key={day.dayId}
          onPress={() => setCurrentDay(day.dayNumber)}
          className={`px-4 py-2 items-center`}
          style={{
            borderBottomWidth: 2,
            borderBottomColor:
              currentDay === day.dayNumber ? "#0088AA" : "transparent",
          }}
        >
          <Text
            className={`text-lg font-sbold ${
              darkMode ? "text-white" : "text-black"
            }`}
          >
            {`Day ${day.dayNumber}`}
          </Text>
          <Text
            className={`text-xs ${
              darkMode ? "text-gray-400" : "text-gray-600"
            }`}
          >
            {day.dayDate ? day.dayDate.toDateString() : "No Date"}{" "}
            {/* Handle missing dayDate */}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  const renderAttractionCards = () => {
    const dayData = locations.find((day) => day.dayNumber === currentDay);

    if (!dayData || dayData.attractions.length === 0) {
      return (
        <Text className="text-center items-start text-gray-500">
          No attractions planned for this day.
        </Text>
      );
    }

    const isSingleAttraction = dayData.attractions.length === 1;

    const attractionCards = dayData.attractions.map((attraction, index) => (
      <View key={attraction.id} className="flex-row items-start mb-4">
        {/* Number and dotted line */}
        <View className="flex items-center mr-4">
          <Text className="font-sbold text-white bg-gray-500 px-2 py-1 rounded-full">
            {index + 1}
          </Text>
          <View
            style={{
              borderRightWidth: 2,
              borderRightColor: "#d1d5db",
              borderStyle: "dashed",
              height: isSingleAttraction ? 230 : "auto",
              flex: isSingleAttraction ? 0 : 1,
            }}
          />
        </View>
        {/* Attraction card */}
        <View className="rounded-lg overflow-hidden shadow-md flex-1">
          {attraction.placeImage ? (
            <Image
              source={{ uri: attraction.placeImage }}
              className="w-full h-40"
            />
          ) : (
            <View className="items-center justify-center w-full h-40 bg-gray-300">
              <Text className="text-gray-600">No Image</Text>
            </View>
          )}
          <View
            className={`p-4 ${darkMode ? "bg-darkmode-lightgray" : "bg-white"}`}
          >
            <Text
              className={`text-lg font-sbold ${
                darkMode ? "text-white" : "text-black"
              }`}
            >
              {attraction.placeName}
            </Text>
            <Text
              className={`text-sm ${
                darkMode ? "text-gray-400" : "text-gray-600"
              }`}
            >
              {attraction.placeAddress || "No Address Available"}
            </Text>
          </View>
        </View>
      </View>
    ));

    return attractionCards;
  };

  if (loading) {
    return (
      <View
        className={`flex-1 items-center justify-center ${darkMode ? "bg-darkmode" : "bg-gray-100"}`}
      >
        <ActivityIndicator size="large" color={darkMode ? "#fff" : "#000"} />
      </View>
    );
  }

  return (
    <SafeAreaView
      className={`flex-1 px-4 ${darkMode ? "bg-darkmode" : "bg-gray-100"}`}
      style={{ marginTop: -15 }}
    >
      <ScrollView>
        {renderDayNavigation()}
        {renderAttractionCards()}
      </ScrollView>
      <TouchableOpacity
        className="items-center py-5 mt-5 mr-2 mb-2 border rounded-lg px-28 border-primary"
        onPress={goToTripStart}
      >
        <Text className="font-sbold text-primary">Start</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

export default List;
