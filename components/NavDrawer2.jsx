import { router } from "expo-router";
import React, { useContext } from "react";
import { View, Text, TouchableHighlight } from "react-native";
import { DarkModeContext } from "../context/Darkmode";
import * as Speech from "expo-speech";

const handleEndRoute = () => {
  Speech.stop();
  Speech.speak("");
  router.push("plan");
};

const NavDrawer2 = ({ distance, duration, eta }) => {
  const { darkMode } = useContext(DarkModeContext);

  return (
    <View
      className={`absolute bottom-0 w-full p-5 border-t border-l border-r shadow-lg rounded-t-2xl border-primary ${
        darkMode ? "bg-darkmode-lightgray" : "bg-white"
      }`}
    >
      <Text
        className={`mb-2 text-3xl font-sblack ${
          darkMode ? "text-white" : "text-black"
        }`}
      >
        {distance} km
      </Text>
      <View className="flex-row items-center">
        <Text
          className={`text-lg font-smedium ${
            darkMode ? "text-white" : "text-black"
          }`}
        >
          {duration}
        </Text>
        <Text
          className={`mx-2 text-lg font-smedium ${
            darkMode ? "text-white" : "text-black"
          }`}
        >
          •
        </Text>
        <Text
          className={`text-lg font-smedium ${
            darkMode ? "text-white" : "text-black"
          }`}
        >
          {eta}
        </Text>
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

export default NavDrawer2;
