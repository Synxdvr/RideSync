import React, { useState } from "react";
import { View, Text, Switch, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const Settings = () => {
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [locationEnabled, setLocationEnabled] = useState(false);

  const toggleNotifications = () => setNotificationsEnabled((prev) => !prev);
  const toggleLocation = () => setLocationEnabled((prev) => !prev);

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <View className="flex-row items-center justify-between py-4 transition-colors duration-1000 ease-in-out">
          <Text className="text-lg font-smedium text-black">Notification</Text>
          <Switch
            value={notificationsEnabled}
            onValueChange={toggleNotifications}
            trackColor={{ false: "primary", true: "primary" }}
            thumbColor={notificationsEnabled ? "primary" : "primary"}
          />
        </View>

        <View className="flex-row items-center justify-between py-4 transition-colors duration-1000 ease-in-out">
          <Text className="text-lg font-smedium text-black">Location</Text>
          <Switch
            value={locationEnabled}
            onValueChange={toggleLocation}
            trackColor={{ false: "primary", true: "primary" }}
            thumbColor={locationEnabled ? "primary" : "primary"}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default Settings;
