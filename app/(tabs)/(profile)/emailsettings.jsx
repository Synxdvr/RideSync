import React, { useContext } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { DarkModeContext } from "../../../context/Darkmode";

const EmailSettings = () => {
  const { darkMode } = useContext(DarkModeContext);
  return (
    <SafeAreaView className={`flex-1 ${darkMode ? "bg-darkmode" : "bg-white"}`}>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <View className="mb-6">
          {/* Old Email */}
          <View className="mb-4">
            <Text
              className={`mb-2 text-base font-smedium ${
                darkMode ? "text-white" : "text-black"
              }`}
            >
              Old Email
            </Text>
            <TextInput
              placeholder="Enter your old email"
              className="p-4 text-base bg-white border border-gray-300 rounded-lg font-smedium"
            />
          </View>

          {/* New Email */}
          <View>
            <Text
              className={`mb-2 text-base font-smedium ${
                darkMode ? "text-white" : "text-black"
              }`}
            >
              New Email
            </Text>
            <TextInput
              placeholder="Enter your new email"
              className="p-4 text-base bg-white border border-gray-300 rounded-lg font-smedium"
            />
          </View>
          <View className="items-center mt-6">
            <TouchableOpacity className="bg-[#0883AA] p-4 rounded-lg w-full mb-4 items-center">
              <Text className="text-black font-sbold">Next</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default EmailSettings;
