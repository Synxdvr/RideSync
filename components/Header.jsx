import React, { useContext } from "react";
import { View, TouchableOpacity, TextInput } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import Entypo from "@expo/vector-icons/Entypo";
import { router } from "expo-router";
import { DarkModeContext } from "../context/Darkmode";

const Header = ({ setModalVisible }) => {
  const { darkMode } = useContext(DarkModeContext);

  return (
    <View className="absolute flex-row items-start top-14 left-5 right-5">
      <View className="flex-1">
        <TouchableOpacity onPress={() => setModalVisible(true)}>
          <View
            className={`flex-row items-center p-2 ${
              darkMode
                ? "bg-darkmode-lightgray border-darkmode-lightgray"
                : "bg-white border-gray-300"
            } rounded-full shadow-md`}
          >
            <TextInput
              placeholder="   Search here"
              placeholderTextColor={darkMode ? "white" : "black"}
              className={`flex-1 ${
                darkMode ? "bg-darkmode-lightgray" : "bg-white"
              } rounded-lg h-7 font-sbold`}
              editable={false}
            />
          </View>
        </TouchableOpacity>
      </View>
      <View className="flex-col ml-3">
        <TouchableOpacity
          className="p-2 mb-2 rounded-full bg-primary"
          onPress={() => router.push("/notif")}
        >
          <Ionicons name="notifications-outline" size={30} color="white" />
        </TouchableOpacity>
        <TouchableOpacity
          className="p-2 rounded-full bg-primary"
          onPress={() => router.push("/chatscreen")}
        >
          <Entypo name="chat" size={30} color="white" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default Header;
