import React, { useState, useContext } from "react";
import { View, Text, Image, TouchableOpacity, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import images from "../../../constants/images";
import { DarkModeContext } from "../../../context/Darkmode";

const Notification = () => {
  // Example notifications
  const { darkMode } = useContext(DarkModeContext);
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      name: "Aiah Desirido",
      message: "Event Creator has messaged you",
      time: new Date(),
      image: require("../../../assets/images/exampleimage/1.png"),
    },
    {
      id: 2,
      name: "Event Reminder",
      message: "Event something something will start sometime tomorrow",
      time: new Date(),
      image: require("../../../assets/images/exampleimage/1.png"),
    },
    {
      id: 3,
      name: "Unread Message",
      message: "asdasd sent you a message",
      time: new Date(Date.now() - 24 * 60 * 60 * 1000), // Yesterday
      image: require("../../../assets/images/exampleimage/1.png"),
    },
    {
      id: 4,
      name: "Bogart Bogatum",
      message: "Hhahahahah baliw",
      time: new Date(Date.now() - 24 * 60 * 60 * 1000), // Yesterday
      image: require("../../../assets/images/exampleimage/1.png"),
    },
    {
      id: 5,
      name: "Aiah Desirido",
      message: "katamad beh",
      time: new Date(Date.now() - 48 * 60 * 60 * 1000), // 2 days ago
      image: require("../../../assets/images/exampleimage/1.png"),
    },
    {
      id: 6,
      name: "Alert!",
      message: "Hala ka, mahahack ka na!",
      time: new Date(Date.now() - 48 * 60 * 60 * 1000), // 2 days ago
      image: require("../../../assets/images/exampleimage/1.png"),
    },
  ]);

  // Formatting date helper function
  const formatDate = (date) => {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);

    if (date.toDateString() === today.toDateString()) return "Today";
    if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
    return date.toLocaleDateString();
  };

  // Clear all notifications handler
  const clearAllNotifications = () => {
    setNotifications([]);
  };

  // Group notifications by date
  const groupedNotifications = notifications.reduce((groups, notification) => {
    const dateKey = formatDate(notification.time);
    if (!groups[dateKey]) {
      groups[dateKey] = [];
    }
    groups[dateKey].push(notification);
    return groups;
  }, {});

  return (
    <View className={`flex-1 p-4 ${darkMode ? "bg-darkmode" : "bg-white"}`}>
      {/* Notifications List */}
      <ScrollView className="flex-1">
        {Object.keys(groupedNotifications).map((date) => (
          <View key={date}>
            {/* Date header */}
            <Text
              className={`mb-2 text-lg font-sbold ${
                darkMode ? "text-darkmode-lightgreen" : "text-black"
              }`}
            >
              {date}
            </Text>

            {groupedNotifications[date].map((notification) => (
              <TouchableOpacity
                key={notification.id}
                className="flex-row items-center justify-between p-4 border-b border-gray-300"
              >
                {/* Notification Left Side (Image) */}
                <Image
                  source={notification.image}
                  className="w-12 h-12 mr-3 rounded-3xl"
                  resizeMode="cover"
                />

                {/* Notification Text Details */}
                <View className="flex-1">
                  <Text
                    className={`text-lg font-sbold ${
                      darkMode ? "text-darkmode-lightblue" : "text-black"
                    }`}
                  >
                    {notification.name}
                  </Text>
                  <Text
                    className={`text-lg font-smedium ${
                      darkMode ? "text-white" : "text-black"
                    }`}
                  >
                    {notification.message}
                  </Text>
                  <Text className="text-sm text-gray-500 font-sregular">
                    {notification.time.toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </Text>
                </View>

                {/* Right Side Arrow Icon */}
                <Ionicons
                  name="chevron-forward"
                  size={24}
                  color={`${darkMode ? "white" : "black"}`}
                />
              </TouchableOpacity>
            ))}
          </View>
        ))}

        {notifications.length === 0 && (
          <View className="items-center justify-center flex-1 mt-5">
            {/* No notifications image */}
            <Image
              source={images.nonotif}
              className="w-full mx-5 aspect-square"
              resizeMode="contain"
            />
            <Text className="text-lg text-center text-gray-500 font-sbold">
              You have no notifications
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

export default Notification;
