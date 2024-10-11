import React from "react";
import { View, Text, TouchableHighlight } from "react-native";

const PlaceDrawer = ({ place, distance, visible }) => {
  if (!visible || !place) return null;

  const { main_text, secondary_text } = place.structured_formatting;

  const handlePress = () => {
    console.log("Get Directions button pressed");
  };

  return (
    <View className="absolute bottom-0 left-0 right-0 bg-white p-5 rounded-t-2xl border-t border-l border-r border-primary">
      <Text className="text-xl font-sblack">{main_text}</Text>
      <Text className="text-sm font-sregular text-gray-500">
        {secondary_text}
      </Text>
      <Text className="text-sm mt-2 font-sbold border p-2 rounded-xl self-start">
        {distance.toFixed(2)}km away
      </Text>
      <TouchableHighlight
        className="mt-4 bg-primary p-3 px-20 rounded-full self-center"
        underlayColor="#066A88"
        onPress={handlePress}
      >
        <Text className="text-white text-center font-sbold">Get Direction</Text>
      </TouchableHighlight>
    </View>
  );
};

export default PlaceDrawer;
