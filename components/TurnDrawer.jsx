import React, { useState, useEffect, useContext } from "react";
import { View, Text, Switch } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import * as Location from "expo-location";
import { getDistance } from "geolib";
import * as Speech from "expo-speech";
import { DarkModeContext } from "../context/Darkmode";
import axios from "axios";

const GOOGLE_MAPS_APIKEY = "AIzaSyCemsGSnQkZnwTuGGYFOnODHNkSXoL2dmA";

const TurnDrawer = ({ origin, destination }) => {
  const { darkMode } = useContext(DarkModeContext);
  const [steps, setSteps] = useState([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [userLocation, setUserLocation] = useState(null);
  const [hasSpoken, setHasSpoken] = useState(false);
  const [isEnglish, setIsEnglish] = useState(true);

  useEffect(() => {
    if (origin && destination) {
      fetchDirections();
    }
  }, [origin, destination]);

  useEffect(() => {
    const getLocation = async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        console.error("Permission to access location was denied");
        return;
      }

      let location = await Location.getCurrentPositionAsync({});
      setUserLocation(location.coords);
    };

    getLocation();
    const locationInterval = setInterval(getLocation, 5000); // Update location every 5 seconds

    return () => clearInterval(locationInterval);
  }, []);

  useEffect(() => {
    if (userLocation && steps.length > 0) {
      let nextStepIndex = currentStepIndex + 1;
      while (nextStepIndex < steps.length) {
        const nextStep = steps[nextStepIndex];
        const distanceToNextStep = getDistance(
          {
            latitude: userLocation.latitude,
            longitude: userLocation.longitude,
          },
          {
            latitude: nextStep.start_location.lat,
            longitude: nextStep.start_location.lng,
          }
        );

        if (distanceToNextStep < 500 && !hasSpoken) {
          speakInstruction(nextStep.html_instructions);
          setHasSpoken(true); // Prevent repeated speech
        } else if (distanceToNextStep > 500) {
          setHasSpoken(false); // Reset for the next instruction
        }

        if (distanceToNextStep < 1000) {
          // If within 1 km of the next step
          setCurrentStepIndex(nextStepIndex);
          break;
        } else {
          nextStepIndex++;
        }
      }
    }
  }, [userLocation, steps]);

  const fetchDirections = async () => {
    const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${origin.latitude},${origin.longitude}&destination=${destination.latitude},${destination.longitude}&key=${GOOGLE_MAPS_APIKEY}`;
    try {
      const response = await fetch(url);
      const result = await response.json();
      if (result.routes.length > 0) {
        const steps = result.routes[0].legs[0].steps;
        setSteps(steps);
        setCurrentStepIndex(0);
      }
    } catch (error) {
      console.error("Error fetching directions:", error);
    }
  };

  const speakInstruction = (instruction) => {
    const instructionText = setInstruction(instruction, 4);
    const textToSpeak = isEnglish
      ? instructionText
      : translateToTagalog(instructionText);

    Speech.speak(textToSpeak, {
      language: isEnglish ? "en-US" : "tl-PH",
    });
  };

  const translateToTagalog = (text) => {
    const translations = {
      "Turn left": "Lumiko pakaliwa",
      "Turn right": "Lumiko pakanan",
      "Go straight": "Dumeretso",
      "Slight left": "Bahagyang pakaliwa",
      "Slight right": "Bahagyang pakanan",
      "Make a U-turn": "Gumawa ng U-turn",
      "In 500 meters": "Sa 500 metro",
      "In 1 kilometer": "Sa 1 kilometro",
      "Into the roundabout": "Pasok sa rotunda",
      "At the roundabout": "Sa rotunda",
      "Exit the roundabout": "Labas sa rotunda",
      "Keep left": "Manatili sa kaliwa",
      "Keep right": "Manatili sa kanan",
      // Add more translations as needed
    };

    // Attempt to match a key in the translations object
    for (const [english, tagalog] of Object.entries(translations)) {
      if (text.includes(english)) {
        return text.replace(english, tagalog);
      }
    }

    // Return the original text if no translation is found
    return text;
  };

  const getIconName = (maneuver) => {
    switch (maneuver) {
      case "turn-left":
        return "turn-left";
      case "turn-right":
        return "turn-right";
      case "turn-slight-left":
        return "turn-slight-left";
      case "turn-slight-right":
        return "turn-slight-right";
      case "uturn-left":
        return "u-turn-left";
      case "uturn-right":
        return "u-turn-right";
      case "straight":
      default:
        return "north";
    }
  };

  const formatDistance = (distance) => {
    if (distance.value < 1000) {
      return `${distance.value} m`;
    }
    return distance.text;
  };

  const setInstruction = (instruction, partsCount = 4) => {
    const parts = instruction.split(/<[^>]+>/g).filter(Boolean);
    return parts.slice(0, partsCount).join("");
  };

  const currentStep = steps[currentStepIndex];

  return (
    <SafeAreaView
      className={`absolute left-0 right-0 p-5 border-b border-l border-r rounded-b-2xl border-primary ${
        darkMode ? "bg-darkmode-lightgray" : "bg-white"
      }`}
    >
      <View className="flex-row items-center justify-between mb-2">
        <Text
          className={`text-lg font-bold ${
            darkMode ? "text-white" : "text-black"
          }`}
        >
          Language: {isEnglish ? "English" : "Tagalog"}
        </Text>
        <Switch
          value={!isEnglish}
          onValueChange={() => setIsEnglish(!isEnglish)}
        />
      </View>
      {currentStep && (
        <View className="flex-row items-center mb-2">
          <MaterialIcons
            name={getIconName(currentStep.maneuver)}
            size={50}
            color={darkMode ? "white" : "black"}
          />
          <View className="ml-2">
            <Text
              className={`text-xl font-bold ${
                darkMode ? "text-white" : "text-black"
              }`}
            >
              {setInstruction(currentStep.html_instructions, 4)}
            </Text>
            <Text
              className={`text-base ${
                darkMode ? "text-gray-400" : "text-gray-600"
              }`}
            >
              {formatDistance(currentStep.distance)}
            </Text>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
};

export default TurnDrawer;
