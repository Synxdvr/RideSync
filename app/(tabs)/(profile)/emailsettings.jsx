import React from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const EmailSettings = () => {
  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <View className="mb-6">
          {/* Old Email */}
          <View className="mb-4">
            <Text className="font-smedium text-base mb-2">Old Email</Text>
            <TextInput
              placeholder="Enter your old email"
              className="border border-gray-300 rounded-lg p-4 text-base bg-white font-smedium"
            />
          </View>

          {/* New Email */}
          <View>
            <Text className="font-smedium text-base mb-2">New Email</Text>
            <TextInput
              placeholder="Enter your new email"
              className="border border-gray-300 rounded-lg p-4 text-base bg-white font-smedium"
            />
          </View>
          <View className="items-center mt-6">
            <TouchableOpacity className="bg-[#0883AA] p-4 rounded-lg w-full mb-4 items-center">
              <Text className="font-sbold text-black">Next</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default EmailSettings;
