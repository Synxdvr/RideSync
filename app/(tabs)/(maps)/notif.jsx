import React, { useState } from "react";
import { View, Text, Image, TouchableOpacity, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import images from "../../../constants/images";

const Notification = () => {
  // Example notifications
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
    <View className="flex-1 p-4">
      {/* Notifications List */}
      <ScrollView className="flex-1">
        {Object.keys(groupedNotifications).map((date) => (
          <View key={date}>
            {/* Date header */}
            <Text className="text-lg font-bold mb-2 font-sbold">{date}</Text>

            {groupedNotifications[date].map((notification) => (
              <TouchableOpacity
                key={notification.id}
                className="flex-row items-center justify-between p-4 border-b border-gray-300"
              >
                {/* Notification Left Side (Image) */}
                <Image
                  source={notification.image}
                  className="rounded-3xl mr-3 w-12 h-12"
                  resizeMode="cover"
                />

                {/* Notification Text Details */}
                <View className="flex-1">
                  <Text className="text-lg font-sbold">
                    {notification.name}
                  </Text>
                  <Text className="text-lg font-smedium">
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
                <Ionicons name="chevron-forward" size={24} color="#000" />
              </TouchableOpacity>
            ))}
          </View>
        ))}

        {notifications.length === 0 && (
          <View className="flex-1 justify-center items-center mt-5">
            {/* No notifications image */}
            <Image
              source={images.nonotif}
              className="w-full aspect-square mx-5"
              resizeMode="contain"
            />
            <Text className="text-lg text-gray-500 text-center font-sbold">
              You have no notifications
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

export default Notification;
