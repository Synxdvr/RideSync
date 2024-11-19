import React, { useState, useEffect, useContext, useCallback } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import firestore from "@react-native-firebase/firestore";
import { DarkModeContext } from "../../../context/Darkmode";
import animations from "../../../constants/animations";
import LottieView from "lottie-react-native";

const Events = () => {
  const { darkMode } = useContext(DarkModeContext);
  const [likedEvents, setLikedEvents] = useState({});
  const [eventList, setEventList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const navigation = useNavigation();

  const toggleLike = (eventId) => {
    setLikedEvents((prev) => ({
      ...prev,
      [eventId]: !prev[eventId],
    }));
  };

  const formatDate = (timestamp) => {
    if (timestamp && timestamp._seconds) {
      const date = new Date(timestamp._seconds * 1000);
      return date.toDateString(); // Format as "Day Month Date Year"
    }
    return "";
  };

  const fetchTrips = async () => {
    try {
      const tripsCollection = await firestore()
        .collection("trips")
        .where("isEvent", "==", true)
        .get();
      const tripsData = tripsCollection.docs.map((doc) => {
        const tripData = doc.data();
        return {
          id: doc.id,
          ...tripData,
          startDate: formatDate(tripData.startDate),
          endDate: formatDate(tripData.endDate),
          image: tripData.image ? { uri: tripData.image } : null,
          profiles: Array.isArray(tripData.profiles)
            ? tripData.profiles.map((profile) => ({ uri: profile }))
            : [],
        };
      });
      setEventList(tripsData);
    } catch (error) {
      console.error("Error fetching Trips from Firestore:", error.message);
    }
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    await fetchTrips();
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [loadData]);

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

  return (
    <SafeAreaView
      className={`flex-1 ${darkMode ? "bg-darkmode" : "bg-white-100"}`}
    >
      <View className="items-center my-10">
        <Text
          className={`text-2xl font-sbold ${
            darkMode ? "text-white" : "text-black"
          }`}
        >
          Events
        </Text>
      </View>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {eventList.map((event) => (
          <TouchableOpacity
            key={event.id}
            className={`mb-8 rounded-2xl shadow-2xl ${
              darkMode ? "bg-darkmode border border-primary" : "bg-white"
            }`}
            onPress={() => {
              if (event.id) {
                navigation.navigate("eventDetails", {
                  id: event.id,
                });
              } else {
                console.log("No event ID found for this event.");
              }
            }}
          >
            <View className="relative">
              {event.image && (
                <Image
                  source={event.image}
                  className="w-full h-28 rounded-2xl"
                  resizeMode="cover"
                />
              )}
              <TouchableOpacity
                className="absolute top-2 right-2"
                onPress={() => toggleLike(event.id)}
              >
                <View className="items-center justify-center w-8 h-8 bg-white rounded-full">
                  <Text
                    className={`text-lg ${
                      likedEvents[event.id] ? "text-red-500" : "text-gray-500"
                    }`}
                  >
                    {likedEvents[event.id] ? "♥" : "♡"}
                  </Text>
                </View>
              </TouchableOpacity>
            </View>
            <View className="flex-row justify-between mt-4 ml-4">
              <View className="flex-1">
                <Text
                  className={`text-lg font-sbold ${
                    darkMode ? "text-white" : "text-black"
                  }`}
                >
                  {event.tripName}
                </Text>
                <Text
                  className={`font-sregular ${
                    darkMode
                      ? "text-darkmode-lightgreen"
                      : "text-primary-greenblue"
                  }`}
                >
                  {`${event.startDate} - ${event.endDate}`}
                </Text>
                <Text className="text-gray-500 font-sregular">
                  {event.place}
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

export default Events;
