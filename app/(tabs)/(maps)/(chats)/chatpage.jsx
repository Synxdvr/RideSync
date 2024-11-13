import React, { useState, useContext } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  FlatList,
  Image,
} from "react-native";
import { useRoute } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { DarkModeContext } from "../../../../context/Darkmode";

const ChatPage = () => {
  const { darkMode } = useContext(DarkModeContext);
  const route = useRoute();
  const { userName } = route.params || {};
  const [messages, setMessages] = useState([
    {
      id: "1",
      sender: userName,
      text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
      time: "09:25 AM",
      type: "received",
      avatar:
        "https://cdn.britannica.com/86/182086-050-5FB81069/singer-Taylor-swift-2013.jpg?w=300",
    },
    {
      id: "2",
      sender: "You",
      text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
      time: "09:25 AM",
      type: "sent",
      avatar:
        "https://static.wikia.nocookie.net/cartoons/images/e/ed/Profile_-_SpongeBob_SquarePants.png/revision/latest?cb=20240420115914",
    },
    {
      id: "3",
      sender: userName,
      text: "Edi Wow",
      time: "09:25 AM",
      type: "received",
      avatar:
        "https://cdn.britannica.com/86/182086-050-5FB81069/singer-Taylor-swift-2013.jpg?w=300",
    },
    {
      id: "4",
      sender: userName,
      text: "Tra gala",
      time: "1:00 PM",
      type: "received",
      avatar:
        "https://cdn.britannica.com/86/182086-050-5FB81069/singer-Taylor-swift-2013.jpg?w=300",
    },
    {
      id: "5",
      sender: userName,
      text: "Ayoko, katamad.",
      time: "1:05 PM",
      type: "sent",
      avatar:
        "https://cdn.britannica.com/86/182086-050-5FB81069/singer-Taylor-swift-2013.jpg?w=300",
    },
  ]);

  const renderMessage = ({ item }) => (
    <View
      className={`flex-row items-start mb-2 ${
        item.type === "sent" ? "self-end" : "self-start"
      }`}
    >
      {item.type === "received" && (
        <Image
          source={{ uri: item.avatar }}
          className="w-10 h-10 mr-2 rounded-full"
        />
      )}
      <View>
        <Text
          className={`font-sbold mb-1 ${
            item.type === "sent" ? "text-right text-primary" : "text-left"
          }`}
        >
          {item.type === "sent" ? "You" : item.sender}
        </Text>
        <View
          className={`${
            item.type === "sent" ? "bg-primary" : "bg-white"
          } p-3 rounded-lg max-w-xs`}
        >
          <Text className="text-black font-sregular">{item.text}</Text>
          <Text className="mt-1 text-xs text-gray-600 font-sregular">
            {item.time}
          </Text>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-gray-100">
      <FlatList
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        className="flex-1 p-4 font-sregular"
        ListFooterComponent={<View style={{ height: 20 }} />}
        contentContainerStyle={{ paddingBottom: 20 }}
      />

      <View className="flex-row items-center p-4 bg-white">
        <TouchableOpacity className="p-4 mr-3 rounded-full bg-primary">
          <Ionicons name="mic" size={24} color="white" />
        </TouchableOpacity>

        <TextInput
          placeholder="Type a message"
          className="flex-1 p-3 bg-gray-200 rounded-full"
        />

        <TouchableOpacity className="p-2 ml-3 rounded-full bg-primary">
          <Ionicons name="send" size={24} color="white" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default ChatPage;
