import React from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";
import { useRouter } from "expo-router";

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
  const router = useRouter();

  const handleCardClick = (userName) => {
    router.push(`/chat/${userName}`);
  };

  return (
    <View className="flex-1 p-5">
      {Messages.map((item) => (
        <TouchableOpacity
          key={item.id}
          className="flex-row bg-white p-2 mb-2 rounded-lg shadow-md"
          onPress={() => handleCardClick(item.userName)}
        >
          <Image
            source={item.userImg}
            className="w-12 h-12 rounded-full mr-3"
          />
          <View className="flex-1">
            <Text className="font-sbold text-lg">{item.userName}</Text>
            <Text className="text-gray-500 font-sregular text-xs">
              {item.messageTime}
            </Text>
            <Text className="font-smedium" numberOfLines={1}>
              {item.messageText}
            </Text>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );
};

export default Chatscreen;
