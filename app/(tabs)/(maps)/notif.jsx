import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { useTailwind } from "nativewind";

const notif = () => {
  const [notifications, setNotifications] = useState([
    "Notification 1",
    "Notification 2",
    "Notification 3",
  ]);

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  return (
    <View className="flex-1 p-4">
      {/* Header */}
      <View className="flex-row justify-between items-center mb-5">
        <TouchableOpacity className="p-2">
          {/* Placeholder for back button color */}
          <View className="w-8 h-8 rounded-full bg-gray-300"></View>
        </TouchableOpacity>

        <Text className="text-xl sbold ">Notification</Text>

        <TouchableOpacity onPress={clearAllNotifications}>
          <Text className="smedium text-blue-500 underline">Clear All</Text>
        </TouchableOpacity>
      </View>

      {/* Notifications List */}
      <View className="flex-1">
        {notifications.length > 0 ? (
          notifications.map((notification, index) => (
            <Text key={index} className="text-lg p-4 border-b border-gray-300">
              {notification}
            </Text>
          ))
        ) : (
          <Text className="text-lg text-gray-500 text-center mt-5">
            No notifications
          </Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  sregular: ["Satoshi", "sans-serif"],
  smedium: ["Satoshi-Medium", "sans-serif"],
  sbold: ["Satoshi-Bold", "sans-serif"],
  colors: {
    primary: {
      DEFAULT: "#0883AA",
      dark: "#0997C2",
    },
  },
});

export default notif;
