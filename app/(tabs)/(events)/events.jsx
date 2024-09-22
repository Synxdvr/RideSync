import React, { useState } from "react";
import { View, Text, Image, TouchableOpacity, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";

const Events = () => {
  const [likedEvents, setLikedEvents] = useState({});

  const toggleLike = (eventId) => {
    setLikedEvents((prev) => ({
      ...prev,
      [eventId]: !prev[eventId],
    }));
  };

  const eventList = [
    {
      id: 1,
      title: "Music Festival",
      date: "2024-09-25",
      time: "18:00",
      place: "Central Park",
      image: require("../../../assets/images/exampleimage/1.png"),
      attendings: 150,
      profiles: [
        require("../../../assets/images/exampleimage/1.png"),
        require("../../../assets/images/exampleimage/1.png"),
        require("../../../assets/images/exampleimage/1.png"),
      ],
      tags: ["Music", "Festival", "Outdoor"],
    },
    {
      id: 2,
      title: "Art Exhibition",
      date: "2024-10-05",
      time: "10:00",
      place: "Art Gallery",
      image: require("../../../assets/images/exampleimage/1.png"),
      attendings: 85,
      profiles: [
        require("../../../assets/images/exampleimage/1.png"),
        require("../../../assets/images/exampleimage/1.png"),
        require("../../../assets/images/exampleimage/1.png"),
      ],
      tags: ["Art", "Exhibition", "Culture"],
    },
    // Add more events as needed
  ];

  return (
    <SafeAreaView className="flex-1 bg-white-100">
      {/* Page Title */}
      <View className="items-center my-10">
        <Text className="text-2xl font-sbold">Events</Text>
      </View>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16 }}>
        {eventList.map((event) => (
          <TouchableOpacity
            key={event.id}
            className="bg-white rounded-lg shadow-2xl mb-8"
            onPress={() =>
              router.push({
                pathname: "/eventDetails",
                params: { id: event.id },
              })
            }
          >
            {/* Event Image with Heart Button */}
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

            {/* Event Details and Attending Section */}
            <View className="flex-row justify-between mt-4 ml-4">
              {/* Event Details (Left Side) */}
              <View className="w-1/2">
                <Text className="text-lg font-sbold">{event.title}</Text>
                <Text className="text-gray-500 font-sregular">
                  {event.date} at {event.time}
                </Text>
                <Text className="text-gray-500 font-sregular">
                  {event.place}
                </Text>
              </View>

              {/* Attending */}
              <View className="w-1/2 justify-center pr-4">
                <View className="flex-row items-center justify-end">
                  {/* Profile Pictures */}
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
              {event.tags.map((tag, index) => (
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
