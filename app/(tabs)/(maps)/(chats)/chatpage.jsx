import React, { useState, useContext, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Image,
} from "react-native";
import { useRoute } from "@react-navigation/native";
import { ref, push, onValue, off } from "firebase/database";
import firestore from "@react-native-firebase/firestore"; // Use Firestore for user data
import auth from "@react-native-firebase/auth"; // Use react-native-firebase/auth
import { database } from "../../../../lib/firebase";
import { Ionicons } from "@expo/vector-icons";
import { DarkModeContext } from "../../../../context/Darkmode";

const ChatPage = () => {
  const { darkMode } = useContext(DarkModeContext);
  const route = useRoute();
  const { groupId, groupName } = route.params || {};
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [userProfiles, setUserProfiles] = useState({}); // Store user names and profile images
  const [currentUserId, setCurrentUserId] = useState(null);

  useEffect(() => {
    // Get the current user ID
    const unsubscribe = auth().onAuthStateChanged((user) => {
      if (user) {
        setCurrentUserId(user.uid);
      } else {
        console.warn("No user is logged in");
      }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (groupId) {
      const messagesRef = ref(database, `groupChats/${groupId}/messages`);

      const unsubscribe = onValue(messagesRef, async (snapshot) => {
        const data = snapshot.val();
        const chatMessages = data
          ? Object.entries(data)
              .map(([key, value]) => ({
                id: key,
                ...value,
              }))
              .sort((a, b) => a.timestamp - b.timestamp)
          : [];

        const uniqueUserIds = [
          ...new Set(chatMessages.map((msg) => msg.userId)),
        ];

        // Fetch user profiles only for users not already in state
        await fetchUserProfiles(uniqueUserIds);

        setMessages(chatMessages);
      });

      return () => off(messagesRef);
    } else {
      console.warn("Group ID is missing.");
    }
  }, [groupId]);

  const fetchUserProfiles = async (userIds) => {
    try {
      const newProfiles = {};
      for (const userId of userIds) {
        if (!userProfiles[userId]) {
          const userDoc = await firestore()
            .collection("users")
            .doc(userId)
            .get();
          if (userDoc.exists) {
            const userData = userDoc.data();
            newProfiles[userId] = {
              userName: `${userData.firstName} ${userData.lastName}`,
              profileImage:
                userData.profileImage || "https://via.placeholder.com/50",
            };
          }
        }
      }
      setUserProfiles((prev) => ({ ...prev, ...newProfiles }));
    } catch (error) {
      console.error("Error fetching user profiles:", error);
    }
  };

  const handleSend = () => {
    if (newMessage.trim() && groupId && currentUserId) {
      const messageRef = ref(database, `groupChats/${groupId}/messages`);
      push(messageRef, {
        userId: currentUserId,
        text: newMessage,
        timestamp: Date.now(),
      });
      setNewMessage("");
    } else {
      console.warn("Group ID or message content is missing.");
    }
  };

  const renderMessage = ({ item }) => (
    <View className="mb-6">
      <Text
        className={`text-xs font-bold mb-1 ${
          item.userId === currentUserId
            ? "text-right text-gray-500"
            : "text-left text-gray-500"
        }`}
      >
        {item.userId === currentUserId
          ? "You"
          : userProfiles[item.userId]?.userName || "Unknown User"}
      </Text>
      <View
        className={`flex-row items-start ${
          item.userId === currentUserId ? "justify-end" : "justify-start"
        }`}
      >
        {item.userId !== currentUserId && (
          <Image
            source={{
              uri:
                userProfiles[item.userId]?.profileImage ||
                "https://via.placeholder.com/50",
            }}
            className="w-10 h-10 mr-3 rounded-full"
          />
        )}
        <View
          className={`${
            item.userId === currentUserId ? "bg-primary" : "bg-gray-200"
          } p-3 rounded-lg max-w-xs`}
        >
          <Text
            className={`${
              item.userId === currentUserId ? "text-white" : "text-black"
            } font-sregular`}
          >
            {item.text}
          </Text>
          <Text className="mt-1 text-xs text-gray-600 font-sregular">
            {new Date(item.timestamp).toLocaleTimeString()}
          </Text>
        </View>
      </View>
    </View>
  );

  return (
    <View className={`flex-1 ${darkMode ? "bg-darkmode" : "bg-gray-100"}`}>
      <FlatList
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        className="flex-1 p-4 font-sregular"
        contentContainerStyle={{ paddingBottom: 20 }}
      />
      <View className="flex-row items-center p-4 bg-white">
        <TextInput
          placeholder="Type a message"
          placeholderTextColor={darkMode ? "gray" : "black"}
          className={`flex-1 p-3 rounded-full ${
            darkMode ? "bg-darkmode-lightgray" : "bg-gray-200"
          }`}
          value={newMessage}
          onChangeText={setNewMessage}
        />
        <TouchableOpacity
          onPress={handleSend}
          className="p-2 ml-3 rounded-full bg-primary"
        >
          <Ionicons name="send" size={24} color="white" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default ChatPage;
