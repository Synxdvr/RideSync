import React, { useState, useContext } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  ScrollView,
} from "react-native";
import { router } from "expo-router";
import { FontAwesome } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { DarkModeContext } from "../../../context/Darkmode";

const { height } = Dimensions.get("window");

const Plan = () => {
  const { darkMode } = useContext(DarkModeContext);
  const [showButtons, setShowButtons] = useState(false);
  const [selectedTrip, setSelectedTrip] = useState("ongoing");

  const handleTripSelect = (tripType) => {
    setSelectedTrip(tripType);
    if (tripType === "ongoing") {
      setShowButtons(showButtons); // Maintain the current state of showButtons
    } else {
      setShowButtons(false); // Hide options when not "On-going Trip"
    }
  };

  const handleShowButtonPress = () => {
    if (selectedTrip === "ongoing") {
      setShowButtons(!showButtons); // Toggle options visibility if "On-going Trip" is selected
    }
  };

  return (
    <SafeAreaView className="flex-1">
      <ScrollView contentContainerStyle={styles.container}>
        {/* Slider Container */}
        <View style={styles.sliderContainer}>
          <TouchableOpacity
            style={[
              styles.tripButton,
              selectedTrip === "ongoing"
                ? styles.activeButton
                : styles.inactiveButton,
            ]}
            onPress={() => handleTripSelect("ongoing")}
          >
            <Text style={styles.buttonText}>On-going Trip</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.tripButton,
              selectedTrip === "past"
                ? styles.activeButton
                : styles.inactiveButton,
            ]}
            onPress={() => handleTripSelect("past")}
          >
            <Text style={styles.buttonText}>Past Trip</Text>
          </TouchableOpacity>
        </View>

        {/* Show/Hide Button */}
        <TouchableOpacity
          style={styles.showButton}
          onPress={handleShowButtonPress}
        >
          <FontAwesome
            name={showButtons ? "close" : "plus"}
            size={24}
            color="white"
          />
        </TouchableOpacity>

        {/* Options Buttons */}
        {selectedTrip === "ongoing" && showButtons && (
          <View style={styles.optionsContainer}>
            <TouchableOpacity
              style={[styles.circleButton, styles.getSuggestButton]}
            >
              <Text
                style={styles.buttonText}
                onPress={() => router.push("/suggest")}
              >
                Get Suggest
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.circleButton, styles.createTripButton]}
              onPress={() => router.push("/create")}
            >
              <Text style={styles.buttonText}>Create New Trip</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    position: "relative", // Ensure positioning works for absolute elements
  },
  sliderContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: height * 0.5, // Adjust for space at the top
    borderRadius: 10,
    overflow: "hidden",
    height: 50,
  },
  tripButton: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  activeButton: {
    backgroundColor: "#0883AA",
  },
  inactiveButton: {
    backgroundColor: "#6c757d",
  },
  buttonText: {
    color: "white",
    fontSize: 13,
    fontWeight: "bold",
  },
  optionsContainer: {
    flexDirection: "column",
    position: "absolute",
    bottom: height * 0.12, // Position above the + button
    right: 24,
    alignItems: "center", // Center the buttons horizontally
  },
  circleButton: {
    width: 60, // Smaller circle size
    height: 60, // Smaller circle size
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 10, // Space between the buttons
  },
  getSuggestButton: {
    backgroundColor: "#0883AA",
  },
  createTripButton: {
    backgroundColor: "#0883AA",
  },
  showButton: {
    backgroundColor: "#0883AA",
    width: 75,
    height: 75,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    position: "absolute",
    bottom: height * 0.03, // 5 inches from the bottom
    right: 20,
  },
});

export default Plan;

//comment
