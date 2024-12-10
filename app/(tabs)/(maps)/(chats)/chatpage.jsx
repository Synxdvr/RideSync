import React, { useState, useContext, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Image,
  SectionList,
} from "react-native";
import { useRoute } from "@react-navigation/native";
import { ref, push, onValue, off } from "firebase/database";
import firestore from "@react-native-firebase/firestore"; // Use Firestore for user data
import auth from "@react-native-firebase/auth"; // Use react-native-firebase/auth
import { database } from "../../../../lib/firebase";
import { Ionicons } from "@expo/vector-icons";
import { DarkModeContext } from "../../../../context/Darkmode";
import { useNavigation } from "@react-navigation/native";

const ChatPage = () => {
  const { darkMode } = useContext(DarkModeContext);
  const route = useRoute();
  const { groupId, groupName } = route.params || {};
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [userProfiles, setUserProfiles] = useState({});
  const [currentUserId, setCurrentUserId] = useState(null);
  const navigation = useNavigation();

  useEffect(() => {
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

  const groupMessagesByDate = (messages) => {
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    const formatDate = (date) => {
      const messageDate = new Date(date);
      if (messageDate.toLocaleDateString() === today.toLocaleDateString()) {
        return "Today";
      } else if (
        messageDate.toLocaleDateString() === yesterday.toLocaleDateString()
      ) {
        return "Yesterday";
      } else {
        return messageDate.toLocaleDateString();
      }
    };

    const groupedMessages = messages.reduce((groups, message) => {
      const dateTitle = formatDate(message.timestamp);
      if (!groups[dateTitle]) {
        groups[dateTitle] = [];
      }
      groups[dateTitle].push(message);
      return groups;
    }, {});

    return Object.keys(groupedMessages).map((date) => ({
      title: date,
      data: groupedMessages[date],
    }));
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
            } font-sregular text-base`}
          >
            {item.text}
          </Text>
          <Text
            className={`mt-1 text-sm font-sregular ${item.userId === currentUserId ? "text-gray-300" : "text-gray-600"}`}
          >
            {new Date(item.timestamp).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </Text>
        </View>
      </View>
    </View>
  );

  const renderSectionHeader = ({ section: { title } }) => (
    <View className="flex-row items-center justify-center my-2">
      <View style={{ flex: 1, height: 1, backgroundColor: "#ccc" }} />
      <Text className="mx-2 font-bold text-gray-500">{`${title}`}</Text>
      <View style={{ flex: 1, height: 1, backgroundColor: "#ccc" }} />
    </View>
  );

  return (
    <View className={`flex-1 ${darkMode ? "bg-darkmode" : "bg-gray-100"}`}>
      <SectionList
        sections={groupMessagesByDate(messages)}
        renderItem={renderMessage}
        renderSectionHeader={renderSectionHeader}
        keyExtractor={(item) => item.id}
        className="flex-1 p-4 font-sregular"
        contentContainerStyle={{ paddingBottom: 20 }}
      />
      <View
        className={`flex-row items-center p-4 ${darkMode ? "bg-darkmode" : "bg-white"}`}
      >
        <TextInput
          placeholder="Type a message"
          placeholderTextColor={darkMode ? "gray" : "black"}
          className={`flex-1 p-3 rounded-full ${
            darkMode
              ? "bg-darkmode-lightgray text-white"
              : "bg-gray-200 text-black"
          }`}
          value={newMessage}
          onChangeText={setNewMessage}
          maxLength={500}
        />
        <TouchableOpacity
          onPress={handleSend}
          className="p-2 ml-3 rounded-full bg-primary"
        >
          <Ionicons name="send" size={24} color="white" />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => navigation.navigate("voicechat", { groupId })}
          className="p-2 ml-3 rounded-full bg-primary"
        >
          <Ionicons name="mic" size={24} color="white" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default ChatPage;
