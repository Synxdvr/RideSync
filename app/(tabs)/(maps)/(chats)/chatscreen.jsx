import React, { useContext } from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";
import { router } from "expo-router";
import { useNavigation } from "@react-navigation/native";
import { DarkModeContext } from "../../../../context/Darkmode";

const Messages = [
  {
    id: "1",
    userName: "Jenny Doe",
    userImg: { uri: "https://via.placeholder.com/50" },
    messageTime: "4 mins ago",
    messageText: "Hey there, this is my test for a post of my social app",
  },
  {
    id: "2",
    userName: "John Doe",
    userImg: { uri: "https://via.placeholder.com/50" },
    messageTime: "2 hours ago",
    messageText: "Hey there, this is my test for a post of my social app",
  },
  {
    id: "3",
    userName: "Ken William",
    userImg: { uri: "https://via.placeholder.com/50" },
    messageTime: "3 mins ago",
    messageText: "Hey there, this is my test for a post of my social app",
  },
];

const Chatscreen = () => {
  const { darkMode } = useContext(DarkModeContext);
  const navigation = useNavigation();
  const handleCardClick = (userName) => {
    navigation.navigate("chatpage", {
      userName: userName,
    });
  };

  return (
    <View className={`flex-1 p-5 ${darkMode ? "bg-darkmode" : "bg-white"}`}>
      {Messages.map((item) => (
        <TouchableOpacity
          key={item.id}
          className={`flex-row p-2 mb-2 rounded-lg shadow-md ${
            darkMode ? "bg-darkmode" : "bg-white"
          }`}
          onPress={() => handleCardClick(item.userName)}
        >
          <Image
            source={item.userImg}
            className="w-12 h-12 mr-3 rounded-full"
          />
          <View className="flex-1">
            <Text
              className={`text-lg font-sbold ${
                darkMode ? "text-darkmode-lightgreen" : "text-black"
              }`}
            >
              {item.userName}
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
