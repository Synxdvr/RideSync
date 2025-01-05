import { router } from "expo-router";
import React, { useContext } from "react";
import { View, Text, TouchableHighlight } from "react-native";
import { DarkModeContext } from "../context/Darkmode";

const PlaceDrawer = ({ place, distance, visible }) => {
  const { darkMode } = useContext(DarkModeContext);
  if (!visible || !place) return null;

  const { main_text, secondary_text } = place.structured_formatting || {};
  const location = place?.geometry?.location;

  const fetchPlaceDetails = async (placeId) => {
    const apiKey = "AIzaSyCemsGSnQkZnwTuGGYFOnODHNkSXoL2dmA";
    const url = `https://maps.googleapis.com/maps/api/place/details/json?placeid=${placeId}&key=${apiKey}`;

    try {
      const response = await fetch(url);
      const result = await response.json();
      const location = result?.result?.geometry?.location;
      if (location) {
        const { lat, lng } = location;
        router.push({
          pathname: "/route",
          params: { latitude: lat, longitude: lng },
        });
      } else {
        console.error("Location data is not available in place details");
      }
    } catch (error) {
      console.error("Error fetching place details:", error);
    }
  };

  const handlePress = () => {
    const placeId = place?.place_id;
    if (placeId) {
      fetchPlaceDetails(placeId);
    } else {
      console.error("Place ID is not available");
    }
  };

  return (
    <View
      className={`absolute bottom-0 left-0 right-0 p-5 rounded-t-2xl border-t border-l border-r border-primary ${
        darkMode ? "bg-darkmode-lightgray" : "bg-white"
      }`}
    >
      <Text
        className={`text-xl font-sblack ${
          darkMode ? "text-white" : "text-black"
        }`}
      >
        {main_text}
      </Text>
      <Text
        className={`text-sm font-sregular ${
          darkMode ? "text-gray-400" : "text-gray-600"
        }`}
      >
        {secondary_text}
      </Text>
      <Text
        className={`self-start p-2 mt-2 text-sm border font-sbold rounded-xl ${
          darkMode ? "border-white text-white" : "border-black text-black"
        }`}
      >
        {distance.toFixed(2)}km away
      </Text>
      <TouchableHighlight
        className="self-center p-3 px-20 mt-4 rounded-full bg-primary"
        underlayColor="#066A88"
        onPress={handlePress}
      >
        <Text className="text-center text-white font-sbold">Get Direction</Text>
      </TouchableHighlight>
    </View>
  );
};

export default PlaceDrawer;
