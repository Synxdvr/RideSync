import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
} from "react-native";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import { router } from "expo-router";
import CustomModal from "react-native-modal";

const details = () => {
  const [isModalVisible, setModalVisible] = useState(false);
  const [selectedPlace, setSelectedPlace] = useState(null);

  const placesData = [
    { name: "Place 1", location: "Location 1" },
    { name: "Place 2", location: "Location 2" },
    { name: "Place 3", location: "Location 3" },
  ];

  const handleNextPress = (place) => {
    setSelectedPlace(place);
    setModalVisible(true);
  };

  const toggleModal = () => {
    setModalVisible(!isModalVisible);
  };

  return (
    <ScrollView className="flex-1 bg-white px-4">
      <View className="flex-row justify-between items-center mb-4">
        <View className="items-center border-b-[3px] border-primary px-4 py-2">
          <Text className="text-lg font-sbold">Day 01</Text>
          <Text className="text-gray-500 font-sregular text-xs">
            14 Feb 2023
          </Text>
        </View>
        <TouchableOpacity className="p-2 bg-gray-200 rounded-full">
          <FontAwesome6 name="plus" size={24} color="black" />
        </TouchableOpacity>
      </View>

      {/* Attraction Cards */}
      <View className="flex items-end">
        {[1, 2, 3].map((item, index) => (
          <View key={index} className="flex-row">
            <View className="flex items-center justify-center">
              <Text className="font-sbold text-white bg-gray-500 p-1 px-2.5 my-1 rounded-full">
                {index + 1}
              </Text>
              <View
                style={{
                  borderRightWidth: 2,
                  borderRightColor: "#d1d5db",
                  borderStyle: "dashed",
                  flex: 1,
                }}
              />
            </View>
            <View className="flex-1 mx-4 py-4">
              {/* to trigger modal here */}
              <TouchableOpacity
                className="rounded-lg p-6 mb-3 shadow-2xl"
                onPress={toggleModal}
              >
                <View className="flex items-center justify-center">
                  <FontAwesome6 name="plus" size={30} color="gray" />
                  <Text className="text-gray-600 font-smedium">
                    Add New Attractions
                  </Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>
        ))}
        <View className="flex justify-center items-center w-11/12 mb-16">
          <TouchableOpacity className="flex items-center gap-2 bg-primary py-5 px-[125px] mt-3 rounded-lg">
            <FontAwesome6 name="plus" size={30} color="white" />
            <Text className="font-smedium text-white">Add More</Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="border border-primary rounded-lg items-center mt-5 py-5 px-[142px] mr-2"
            onPress={() => router.push("/places")}
          >
            <Text className="font-sbold text-primary">Done</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Modal for adding new attractions */}
      <CustomModal
        isVisible={isModalVisible}
        onBackdropPress={toggleModal}
        style={{ justifyContent: "flex-end", margin: 0 }}
      >
        <View className="bg-white rounded-t-lg p-4 h-3/5">
          <SafeAreaView className="flex-1">
            <ScrollView className="p-4">
              <Text className="font-sbold text-xl mb-4">Top Places</Text>
              <View className="flex-row flex-wrap justify-between">
                {placesData.map((place, index) => (
                  <View
                    key={index}
                    className="w-[45%] mb-4 bg-white shadow-lg rounded-lg p-3"
                  >
                    <Text className="font-smedium text-lg">{place.name}</Text>
                    <Text className="font-smedium text-gray-500">
                      {place.location}
                    </Text>
                    <TouchableOpacity
                      className="bg-[#0883AA] p-2 rounded-lg mt-2 items-center"
                      onPress={() => handleNextPress(place)}
                    >
                      <Text className="text-white font-sbold">Add to trip</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>

              <View className="items-center w-full mt-8">
                <TouchableOpacity className="bg-[#0883AA] p-4 rounded-lg w-[90%] mb-4 items-center">
                  <Text className="text-white font-sbold">Next</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  className="border border-[#0883AA] p-4 rounded-lg w-[90%] items-center"
                  onPress={() => router.push("/plan")}
                >
                  <Text className="text-[#0883AA] font-sbold">Cancel</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </SafeAreaView>
        </View>
      </CustomModal>
    </ScrollView>
  );
};

export default details;
