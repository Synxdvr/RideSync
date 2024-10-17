import { router } from "expo-router";
import React from "react";
import { View, Text, TouchableHighlight } from "react-native";

const handleEndRoute = () => {
  router.push("maps");
};

const NavDrawer = ({ distance, duration, eta }) => {
  return (
    <View className="absolute bottom-0 w-full p-5 bg-white border-t border-l border-r shadow-lg rounded-t-2xl border-primary">
      <Text className="mb-2 text-3xl font-sblack">{distance} km</Text>
      <View className="flex-row items-center">
        <Text className="text-lg font-smedium">{duration}</Text>
        <Text className="mx-2 text-lg font-smedium">•</Text>
        <Text className="text-lg font-smedium">{eta}</Text>
      </View>
      <TouchableHighlight
        className="self-center p-3 px-20 mt-4 rounded-full bg-primary"
        underlayColor="#066A88"
        onPress={handleEndRoute}
      >
        <Text className="text-center text-white font-sbold">End Route</Text>
      </TouchableHighlight>
    </View>
  );
};

export default NavDrawer;
