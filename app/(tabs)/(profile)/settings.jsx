import React, { useState, useContext, useEffect } from "react";
import { View, Text, Switch, ScrollView, Alert, Linking } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { DarkModeContext } from "../../../context/Darkmode";
import * as Location from "expo-location";

const Settings = () => {
  const { darkMode } = useContext(DarkModeContext);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [locationEnabled, setLocationEnabled] = useState(false);

  useEffect(() => {
    const checkLocationPermission = async () => {
      const { status } = await Location.getForegroundPermissionsAsync();
      if (status === "granted") {
        setLocationEnabled(true);
      }
    };

    checkLocationPermission();
  }, []);

  const toggleNotifications = () => setNotificationsEnabled((prev) => !prev);

  const toggleLocation = async () => {
    if (locationEnabled) {
      Alert.alert(
        "Permission Required",
        "To fully disable location access, please revoke the permission from your device's settings.",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Open Settings",
            onPress: () => {
              Linking.openSettings();
            },
          },
        ]
      );
      setLocationEnabled(false);
    } else {
      // If toggling on, request permission
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === "granted") {
        setLocationEnabled(true);
      } else {
        Alert.alert(
          "Permission Denied",
          "Location permission is required to enable this feature."
        );
      }
    }
  };

  return (
    <SafeAreaView className={`flex-1 ${darkMode ? "bg-darkmode" : "bg-white"}`}>
      <ScrollView>
        <View className="flex-row items-center justify-between p-4 transition-colors duration-1000 ease-in-out">
          <Text
            className={`text-lg font-smedium ${darkMode ? "text-white" : "text-black"}`}
          >
            Notification
          </Text>
          <Switch
            value={notificationsEnabled}
            onValueChange={toggleNotifications}
            trackColor={{ false: "gray", true: "#0883AA" }} // Updated to match dark mode toggle
            thumbColor={darkMode ? "#2CA8A8" : "#0883AA"} // Updated to match dark mode toggle
          />
        </View>

        <View className="flex-row items-center justify-between p-4 transition-colors duration-1000 ease-in-out">
          <Text
            className={`text-lg font-smedium ${darkMode ? "text-white" : "text-black"}`}
          >
            Location
          </Text>
          <Switch
            value={locationEnabled}
            onValueChange={toggleLocation}
            trackColor={{ false: "gray", true: "#0883AA" }} // Updated to match dark mode toggle
            thumbColor={darkMode ? "#2CA8A8" : "#0883AA"} // Updated to match dark mode toggle
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default Settings;
