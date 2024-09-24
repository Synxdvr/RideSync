import React from "react";
import { View, TouchableOpacity, TextInput } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import Entypo from "@expo/vector-icons/Entypo";
import { router } from "expo-router";

const Header = ({ setModalVisible }) => {
  return (
    <View className="absolute top-14 left-5 right-5 flex-row items-start">
      <View className="flex-1">
        <TouchableOpacity onPress={() => setModalVisible(true)}>
          <View className="bg-white rounded-full shadow-md border border-gray-300 p-2 flex-row items-center">
            <TextInput
              placeholder="Type Here..."
              className="bg-white rounded-lg flex-1 h-7 font-sbold"
              editable={false}
            />
          </View>
        </TouchableOpacity>
      </View>
      <View className="ml-3 flex-col">
        <TouchableOpacity
          className="bg-primary rounded-full p-2 mb-2"
          onPress={() => router.push("/notif")}
        >
          <Ionicons name="notifications-outline" size={30} color="white" />
        </TouchableOpacity>
        <TouchableOpacity
          className="bg-primary rounded-full p-2"
          onPress={() => router.push("/chatscreen")}
        >
          <Entypo name="chat" size={30} color="white" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default Header;
