import React, { useContext } from "react";
import { View, Text, TouchableHighlight } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { DarkModeContext } from "../context/Darkmode";

const RouteDrawer = ({ eta, distance, arrivalTime, origin, destination }) => {
  const { darkMode } = useContext(DarkModeContext);
  const navigation = useNavigation();
  const roundedEta = Math.round(eta);
  const roundedDistance = Math.round(distance);

  const formatEta = (minutes) => {
    if (minutes > 59) {
      const hours = Math.floor(minutes / 60);
      const remainingMinutes = minutes % 60;
      return `${hours} hour${hours > 1 ? "s" : ""} ${remainingMinutes} minute${
        remainingMinutes !== 1 ? "s" : ""
      }`;
    }
    return `${minutes} minute${minutes !== 1 ? "s" : ""}`;
  };

  const handleStartRoute = () => {
    navigation.navigate("liveNavigation", {
      origin: { latitude: origin.latitude, longitude: origin.longitude },
      destination: {
        latitude: destination.latitude,
        longitude: destination.longitude,
      },
    });
  };

  return (
    <View
      className={`absolute bottom-0 left-0 right-0 p-5 border-primary border-t border-l border-r rounded-t-2xl ${
        darkMode ? "bg-darkmode-lightgray" : "bg-white"
      }`}
    >
      <View className="flex-row items-center justify-between">
        <Text
          className={`text-xl font-sblack ${
            darkMode ? "text-white" : "text-black"
          }`}
        >
          {formatEta(roundedEta)}
        </Text>
        <Text
          className={`self-start p-2 mt-2 text-sm border border-primary font-sbold rounded-xl ${
            darkMode ? "text-white" : "text-black"
          }`}
        >
          {roundedDistance} km away
        </Text>
      </View>
      <Text
        className={`text-base font-sregular ${
          darkMode ? "text-gray-400" : "text-black"
        }`}
      >
        {arrivalTime}
      </Text>
      <TouchableHighlight
        disabled={!origin || !destination}
        className={`self-center p-3 px-20 mt-4 rounded-full ${
          origin && destination ? "bg-primary" : "bg-gray-400"
        }`}
        underlayColor="#066A88"
        onPress={handleStartRoute}
      >
        <Text className="text-center text-white font-sbold">Start Route</Text>
      </TouchableHighlight>
    </View>
  );
};

export default RouteDrawer;
