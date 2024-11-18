import React, { useContext, useEffect, useState } from "react";
import { Image, Text, TouchableOpacity, View, Button } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { DarkModeContext } from "../../../../context/Darkmode";
import {
  ref,
  push,
  onValue,
  off,
  orderByChild,
  query,
  limitToLast,
} from "firebase/database";
import { database } from "../../../../lib/firebase";

const Chatscreen = () => {
  const { darkMode } = useContext(DarkModeContext);
  const navigation = useNavigation();
  const [groupChats, setGroupChats] = useState([]);

  useEffect(() => {
    const groupChatsRef = ref(database, "groupChats/");

    const unsubscribe = onValue(groupChatsRef, async (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const parsedGroupChats = await Promise.all(
          Object.keys(data).map(async (key) => {
            const latestMessageRef = query(
              ref(database, `groupChats/${key}/messages`),
              orderByChild("timestamp"),
              limitToLast(1)
            );

            let latestMessage = {};
            const latestMessageSnapshot = await new Promise((resolve) =>
              onValue(latestMessageRef, resolve, { onlyOnce: true })
            );

            if (latestMessageSnapshot.exists()) {
              latestMessage = Object.values(latestMessageSnapshot.val())[0];
            }

            return {
              id: key,
              ...data[key],
              messageText: latestMessage.text || "Start the conversation...",
              messageTime: latestMessage.timestamp
                ? new Date(latestMessage.timestamp).toLocaleString()
                : "No recent activity",
            };
          })
        );
        setGroupChats(parsedGroupChats);
      } else {
        setGroupChats([]);
      }
    });

    return () => off(groupChatsRef);
  }, []);

  const handleCardClick = (groupId, groupName) => {
    navigation.navigate("chatpage", {
      groupId,
      groupName,
    });
  };

  const createGroupChat = () => {
    const groupChatRef = ref(database, "groupChats/");
    const newGroupChat = {
      groupName: "Test Chat",
      groupImg: null, // Default to null
      members: [
        "xfEgxW9sD8QRDNtONByfoYPuIMC3",
        "ouHeE8kimngUzc2CLtTcF3AcEJT2",
        "OjN6AoLViZWgtlt8gGOcL1C2yy72",
      ],
    };

    push(groupChatRef, newGroupChat);
  };

  return (
    <View className={`flex-1 p-5 ${darkMode ? "bg-darkmode" : "bg-white"}`}>
      <Button title="Create Test Group Chat" onPress={createGroupChat} />
      {groupChats.map((item) => (
        <TouchableOpacity
          key={item.id}
          className={`flex-row p-2 mb-2 rounded-lg shadow-md ${
            darkMode ? "bg-darkmode" : "bg-white"
          }`}
          onPress={() => handleCardClick(item.id, item.groupName)}
        >
          <Image
            source={{
              uri: item.groupImg || "https://via.placeholder.com/50",
            }}
            className="w-12 h-12 mr-3 rounded-full"
          />
          <View className="flex-1">
            <Text
              className={`text-lg font-sbold ${
                darkMode ? "text-darkmode-lightgreen" : "text-black"
              }`}
            >
              {item.groupName}
            </Text>
            <Text
              className={`text-xs font-sregular ${
                darkMode ? "text-gray-400" : "text-gray-600"
              }`}
            >
              {item.messageTime}
            </Text>
            <Text
              className={`font-smedium ${
                darkMode ? "text-white" : "text-black"
              }`}
              numberOfLines={1}
            >
              {item.messageText}
            </Text>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );
};

export default Chatscreen;
