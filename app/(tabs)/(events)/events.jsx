import React, { useState, useEffect } from "react";
import { View, Text, Image, TouchableOpacity, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import firestore from "@react-native-firebase/firestore";

// const eventImage = require("../../../assets/images/exampleimage/1.png");

const Events = () => {
  const [likedEvents, setLikedEvents] = useState({});
  const [eventList, setEventList] = useState([]);
  const [loading, setLoading] = useState(true);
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

  useEffect(() => {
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
        setLoading(false);
      } catch (error) {
        console.error("Error fetching events from Firestore:", error.message);
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-white-100 items-center justify-center">
        <Text>Loading...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white-100">
      <View className="items-center my-10">
        <Text className="text-2xl font-sbold">Events</Text>
      </View>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16 }}>
        {eventList.map((event) => (
          <TouchableOpacity
            key={event.id}
            className="bg-white rounded-lg shadow-2xl mb-8"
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
                className="w-full h-40 rounded-lg"
                resizeMode="cover"
              />
              <TouchableOpacity
                className="absolute top-2 right-2"
                onPress={() => toggleLike(event.id)}
              >
                <View className="w-8 h-8 bg-white rounded-full items-center justify-center">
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
                <Text className="text-lg font-sbold">{event.title}</Text>
                <Text className="text-gray-500 font-sregular">
                  {event.date}
                </Text>
                <Text className="text-gray-500 font-sregular">
                  {event.time}
                </Text>
                <Text className="text-gray-500 font-sregular">
                  {event.place}
                </Text>
              </View>

              <View className="w-1/2 justify-center pr-4">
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
                      <View className="w-8 h-8 rounded-full bg-gray-300 items-center justify-center -ml-5">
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
            <View className="flex-row flex-wrap mt-4 ml-4 mb-2">
              {Array.isArray(event.tags) &&
                event.tags.map((tag, index) => (
                  <View
                    key={index}
                    className="px-2 py-1 bg-gray-200 rounded-full mr-2 mb-2"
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
