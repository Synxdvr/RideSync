import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Image,
} from "react-native";
import { useRoute } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
const ChatPage = () => {
  const route = useRoute();
  const { userName } = route.params || {};
  const [messages, setMessages] = useState([
    {
      id: "1",
      sender: userName,
      text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
      time: "09:25 AM",
      type: "received",
      avatar: require("../../../../assets/images/exampleimage/1.png"),
    },
    {
      id: "2",
      sender: "You",
      text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
      time: "09:25 AM",
      type: "sent",
      avatar: require("../../../../assets/images/exampleimage/1.png"),
    },
    {
      id: "3",
      sender: userName,
      text: "Edi Wow",
      time: "09:25 AM",
      type: "received",
      avatar: require("../../../../assets/images/exampleimage/1.png"),
    },
  ]);

  const renderMessage = ({ item }) => (
    <View
      className={`flex-row items-start mb-2 ${
        item.type === "sent" ? "self-end" : "self-start"
      }`}
    >
      {item.type === "received" && (
        <Image source={item.avatar} className="w-10 h-10 rounded-full mr-2" />
      )}
      <View
        className={`${
          item.type === "sent" ? "bg-primary" : "bg-white"
        } p-3 rounded-lg max-w-xs`}
      >
        <Text className="text-black font-sregular">{item.text}</Text>
        <Text className="text-xs text-gray-600 mt-1 font-sregular">
          {item.time}
        </Text>
      </View>
    </View>
  );

  return (
    <View className="flex-1 bg-gray-100">
      <View className="bg-white p-4 shadow-md items-center">
        <Text className="text-lg font-bold font-sbold ">
          Chat with {userName}
        </Text>
      </View>

      <FlatList
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        className="flex-1 p-4 font-sregular"
      />

      <View className="flex-row items-center p-4 bg-white">
        <TouchableOpacity className="bg-primary p-4 rounded-full mr-3">
          <Ionicons name="mic" size={24} color="white" />
        </TouchableOpacity>

        <TextInput
          placeholder="Type a message"
          className="flex-1 p-3 bg-gray-200 rounded-full"
        />

        <TouchableOpacity className="ml-3 p-2 bg-primary rounded-full">
          <Ionicons name="send" size={24} color="white" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default ChatPage;
