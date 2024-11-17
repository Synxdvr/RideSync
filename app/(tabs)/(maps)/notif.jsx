import React, { useState, useContext, useEffect } from "react";
import { View, Text, Image, TouchableOpacity, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import images from "../../../constants/images";
import { DarkModeContext } from "../../../context/Darkmode";
import firestore from "@react-native-firebase/firestore"; // Import Firestore
import auth from "@react-native-firebase/auth"; // Import Auth
import { useNavigation } from "@react-navigation/native"; // Use navigation

const Notification = () => {
  // Example notifications
  const { darkMode } = useContext(DarkModeContext);
  const [notifications, setNotifications] = useState([]);
  const navigation = useNavigation(); // Initialize navigation

  useEffect(() => {
    fetchNotifications();

    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity onPress={clearAllNotifications}>
          <Text className="text-lg text-blue-500 underline font-sregular">
            Clear All
          </Text>
        </TouchableOpacity>
      ),
    });
  }, [notifications]); // Update when notifications change

  const fetchNotifications = async () => {
    const userId = auth().currentUser.uid;
    const snapshot = await firestore()
      .collection("notifications")
      .where("userId", "==", userId)
      .orderBy("createdAt", "desc")
      .get();

    const notificationsData = await Promise.all(
      snapshot.docs.map(async (doc) => {
        const notification = doc.data();

        // Safely convert Firestore timestamp to Date or fallback to current date
        notification.time = notification.time
          ? notification.time.toDate()
          : new Date();

        if (notification.type === "like") {
          const likerDoc = await firestore()
            .collection("users")
            .doc(notification.likedBy)
            .get();

          if (likerDoc.exists) {
            const likerData = likerDoc.data();
            notification.likerName = `${likerData.firstName} ${likerData.lastName}`;
            notification.likerProfileImage = likerData.profileImage;

            // Custom message for like notifications
            notification.message = `${notification.likerName} likes your post!`;
          }
        }

        return { id: doc.id, ...notification };
      })
    );

    setNotifications(notificationsData);
  };

  // Formatting date helper function
  const formatDate = (date) => {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);

    if (date.toDateString() === today.toDateString()) return "Today";
    if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
    return date.toLocaleDateString();
  };

  const clearAllNotifications = async () => {
    try {
      const userId = auth().currentUser.uid;

      // Get all notifications for the current user
      const snapshot = await firestore()
        .collection("notifications")
        .where("userId", "==", userId)
        .get();

      if (!snapshot.empty) {
        // Use a batch to delete multiple documents
        const batch = firestore().batch();
        snapshot.docs.forEach((doc) => {
          batch.delete(doc.ref);
        });

        // Commit the batch
        await batch.commit();
      }

      // Clear local notifications state
      setNotifications([]);
    } catch (error) {
      console.error("Error clearing notifications:", error);
    }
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
                  source={
                    notification.type === "like" &&
                    notification.likerProfileImage
                      ? { uri: notification.likerProfileImage }
                      : notification.image
                        ? notification.image
                        : { uri: "https://via.placeholder.com/50" }
                  }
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
