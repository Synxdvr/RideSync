import React from "react";
import { View, Text, Image, TouchableOpacity, ScrollView } from "react-native";
import MapView from "react-native-maps";
import { FontAwesome } from "@expo/vector-icons";
import firestore from "@react-native-firebase/firestore";

// Import Image Statically
import eventImage from "../../../assets/images/exampleimage/1.png";

// JSON Data
const eventData = {
  title: "Luzon Loop",
  description:
    "Explore the scenic Luzon Loop, an exciting road trip that takes you through the beautiful landscapes of Northern Luzon! Drive along well-maintained highways and picturesque coastal roads, passing through historic towns, lush mountain ranges, and vibrant cities. Whether you're a seasoned adventurer or a casual traveler, the Luzon Loop promises a journey filled with breathtaking views and unforgettable experiences.",
  date: "Thur, 26 May, 09:00 am",
  attending: false,
  location: {
    latitude: 14.6016,
    longitude: 120.983,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  },
  image: eventImage,
};

const eventDetails = () => {
  return (
    <ScrollView className="flex-1 bg-white">
      <View className="w-full h-64 rounded-lg">
        <Image
          source={eventData.image}
          className="w-full h-full object-cover"
        />
      </View>

      {/* Event Info Section */}
      <View className="p-4 mt-7 mx-3">
        <Text className="text-2xl font-sbold text-gray-900">
          {eventData.title}
        </Text>
        <View className="h-0.5 bg-gray-300 my-1" />
        <Text className="text-gray-700 mt-1">{eventData.description}</Text>
        <View className="h-0.5 bg-gray-300 my-1" />
        <View className="mt-1 flex-row items-center">
          <Text className="text-primary font-sregular">{eventData.date}</Text>
          {eventData.attending && (
            <View className="ml-2 bg-gray-200 px-2 py-1 rounded-full flex-row items-center">
              <FontAwesome name="check" size={16} color="green" />
              <Text className="ml-1 text-green-600">Attending</Text>
            </View>
          )}
        </View>

        <Text className="text-gray-500 mt-2 font-sregular">Event place</Text>
      </View>

      <View className="h-28 mt-4 items-center">
        <View className="w-[87%] border-2 border-primary rounded-lg overflow-hidden">
          <MapView
            style={{ width: "100%", height: "100%" }}
            initialRegion={eventData.location}
          />
        </View>
      </View>

      <View className="flex-row justify-around mt-10 mx-2">
        <TouchableOpacity className="bg-primary px-16 py-0.5 rounded-full justify-center">
          <Text className="text-white text-lg font-sbold">Join</Text>
        </TouchableOpacity>
        <TouchableOpacity className="border border-primary px-11 py-0.5 rounded-full justify-center">
          <Text className="text-primary text-lg font-sbold">Message</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default eventDetails;
