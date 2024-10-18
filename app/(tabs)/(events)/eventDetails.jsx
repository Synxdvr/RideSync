import React, { useState, useEffect } from "react";
import { View, Text, Image, TouchableOpacity, ScrollView } from "react-native";
import MapView from "react-native-maps";
import { FontAwesome } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRoute } from "@react-navigation/native";
import firestore from "@react-native-firebase/firestore";

// import eventImage from "../../../assets/images/exampleimage/1.png";

const eventDetails = () => {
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
          const eventDoc = await firestore().collection("events").doc(id).get();
          if (eventDoc.exists) {
            const data = eventDoc.data();
            setEventData({
              ...data,
              date: formatDate(data.date),
              image: data.image ? { uri: data.image } : eventImage,
              location: {
                latitude: data.location.latitude,
                longitude: data.location.longitude,
                latitudeDelta: 0.05,
                longitudeDelta: 0.05,
              },
            });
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
      <SafeAreaView className="flex-1 bg-white-100 items-center justify-center">
        <Text>Loading...</Text>
      </SafeAreaView>
    );
  }

  if (!eventData) {
    return (
      <SafeAreaView className="flex-1 bg-white-100 items-center justify-center">
        <Text>No event found</Text>
      </SafeAreaView>
    );
  }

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
        <Text className="text-gray-500 mt-2 font-sregular">
          {eventData.place}
        </Text>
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
