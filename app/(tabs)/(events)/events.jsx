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
      return date.toLocaleString();
    }
    return "";
  };

  const fetchEvents = async () => {
    try {
      const eventsCollection = await firestore().collection("events").get();
      const eventsData = eventsCollection.docs.map((doc) => {
        const eventData = doc.data();
        return {
          id: doc.id,
          ...eventData,
          date: formatDate(eventData.date),
          image: eventData.image ? { uri: eventData.image } : eventImage,
          profiles: Array.isArray(eventData.profiles)
            ? eventData.profiles.map((profile) => ({ uri: profile }))
            : [],
        };
      });
      setEventList(eventsData);
    } catch (error) {
      console.error("Error fetching events from Firestore:", error.message);
    }
  };

  const fetchTrips = async () => {
    try {
      const tripsCollection = await firestore()
        .collection("trips")
        .where("isEvent", "==", true)
        .get();
      const tripsData = tripsCollection.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      console.log("Fetched trips with isEvent: true", tripsData);
    } catch (error) {
      console.error("Error fetching Trips from Firestore:", error.message);
    }
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    await Promise.all([fetchEvents(), fetchTrips()]);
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
            darkMode ? "text-darkmode-lightblue" : "text-black"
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
              <Image
                source={event.image}
                className="w-full h-28 rounded-2xl"
                resizeMode="cover"
              />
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
              <View className="w-1/2">
                <Text
                  className={`text-lg font-sbold ${
                    darkMode ? "text-white" : "text-black"
                  }`}
                >
                  {event.title}
                </Text>
                <Text
                  className={`font-sregular ${
                    darkMode
                      ? "text-darkmode-lightgreen"
                      : "text-primary-greenblue"
                  }`}
                >
                  {event.date}
                </Text>
                <Text className="text-gray-500 font-sregular">
                  {event.place}
                </Text>
              </View>

              <View className="justify-center w-1/2 pr-4">
                <View className="flex-row items-center justify-end">
                  <View className="flex-row items-center">
                    {event.profiles.slice(0, 3).map((profile, index) => (
                      <Image
                        key={index}
                        source={profile}
                        className={`w-8 h-8 rounded-full border-2 border-white ${
                          index !== 0 ? "-ml-5" : ""
                        }`}
                        resizeMode="cover"
                      />
                    ))}
                    {event.attendings > 3 && (
                      <View className="items-center justify-center w-8 h-8 -ml-5 bg-gray-300 rounded-full">
                        <Text className="text-xs text-black font-sregular">
                          +{event.attendings - 3}
                        </Text>
                      </View>
                    )}
                  </View>
                </View>
              </View>
            </View>

            {/* Tags */}
            <View className="flex-row flex-wrap mt-4 mb-2 ml-4">
              {Array.isArray(event.tags) &&
                event.tags.map((tag, index) => (
                  <View
                    key={index}
                    className="px-2 py-1 mb-2 mr-2 bg-gray-200 rounded-full"
                  >
                    <Text className="text-sm text-gray-700 font-sregular">
                      #{tag}
                    </Text>
                  </View>
                ))}
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

export default Events;
