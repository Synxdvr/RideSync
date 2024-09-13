import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import React from "react";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import { router } from "expo-router";

const details = () => {
  return (
    <ScrollView className="flex-1 bg-white px-4 py-6">
      {/* Header Section */}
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

      {/* List of Plans */}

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
              ></View>
            </View>
            <View className="flex-1 mx-4 py-4">
              <TouchableOpacity className="rounded-lg p-6 mb-3 shadow-2xl">
                <View className="flex items-center justify-center">
                  <FontAwesome6 name="plus" size={30} color="gray" />
                  <Text className="text-gray-600 font-smedium">
                    Add New Attractions
                  </Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                className="rounded-lg p-4"
                style={{
                  borderStyle: "dashed",
                  borderColor: "#d1d5db",
                  borderWidth: 2,
                }}
              >
                <Text className="text-gray-600 text-center font-sregular">
                  Tap Here To Choose Your Transport Method
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
        <View className="flex justify-center items-center w-full">
          <TouchableOpacity className="flex items-center gap-2 bg-primary py-5 px-24 mt-3 rounded-lg">
            <FontAwesome6 name="plus" size={30} color="white" />
            <Text className="font-smedium text-white">Add More</Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="border border-primary p-4 rounded-lg items-center mt-5 py-5 px-28"
            onPress={() => router.push("/places")}
          >
            <Text className="font-sbold text-primary">Done</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

export default details;
