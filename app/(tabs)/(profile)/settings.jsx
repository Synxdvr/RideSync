import React, { useState, useContext } from "react";
import { View, Text, Switch, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { DarkModeContext } from "../../../context/Darkmode";

const Settings = () => {
  const { darkMode } = useContext(DarkModeContext);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [locationEnabled, setLocationEnabled] = useState(false);

  const toggleNotifications = () => setNotificationsEnabled((prev) => !prev);
  const toggleLocation = () => setLocationEnabled((prev) => !prev);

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
            trackColor={{ false: "violet", true: "#352555" }}
            thumbColor={darkMode ? "purple" : "#352555"}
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
            trackColor={{ false: "violet", true: "#352555" }}
            thumbColor={darkMode ? "purple" : "#352555"}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default Settings;
