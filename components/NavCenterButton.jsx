import React from "react";
import { TouchableHighlight } from "react-native";
import { Ionicons } from "@expo/vector-icons";

const NavCenterButton = ({ mapRef, location, darkMode }) => {
  const centerMapOnUser = () => {
    if (mapRef.current && location) {
      const newRegion = {
        latitude: location.latitude,
        longitude: location.longitude,
        latitudeDelta: 0.001,
        longitudeDelta: 0.001,
      };

      mapRef.current.animateToRegion(newRegion, 1000);
    } else {
      console.log("Map reference or location is not available");
    }
  };

  return (
    <TouchableHighlight
      className={`absolute p-3 ${
        darkMode ? "bg-darkmode-lightgray" : "bg-white"
      } border border-gray-300 rounded-full shadow-lg bottom-20 right-7`}
      onPress={centerMapOnUser}
      underlayColor="#DDDDDD"
    >
      <Ionicons name="locate" size={30} color={darkMode ? "white" : "black"} />
    </TouchableHighlight>
  );
};

export default NavCenterButton;
