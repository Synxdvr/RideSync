import React from "react";
import { View, Text, TouchableHighlight } from "react-native";

const RouteDrawer = ({ eta, distance, onStartRoute, arrivalTime }) => {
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

  return (
    <View className="absolute bottom-0 left-0 right-0 p-5 bg-white border-t border-l border-r rounded-t-2xl border-primary">
      <View className="flex-row items-center justify-between">
        <Text className="text-xl font-sblack">{formatEta(roundedEta)}</Text>
        <Text className="self-start p-2 mt-2 text-sm border font-sbold rounded-xl">
          {roundedDistance} km away
        </Text>
      </View>
      <Text className="text-base font-sregular">{arrivalTime}</Text>
      <TouchableHighlight
        className="self-center p-3 px-20 mt-4 rounded-full bg-primary"
        underlayColor="#066A88"
        onPress={onStartRoute}
      >
        <Text className="text-center text-white font-sbold">Start Route</Text>
      </TouchableHighlight>
    </View>
  );
};

export default RouteDrawer;
