import {
  Text,
  View,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from "react-native";
import { useState } from "react";
import Icon from "react-native-vector-icons/Ionicons";
import { router } from "expo-router";

const forgotpassword3 = () => {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleChangePassword = () => {
    if (newPassword === confirmPassword) {
      console.log("Password updated successfully");
      router.push("/login");
    } else {
      console.log("Passwords do not match");
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-1 items-center p-5 pt-20">
          {/* Back button */}
          <TouchableOpacity
            onPress={() => router.back()}
            className="absolute top-10 left-5"
          >
            <Icon name="arrow-back" size={30} color="#000" />
          </TouchableOpacity>

          <Text className="text-3xl font-sbold my-12 text-black w-full text-left">
            Change Password
          </Text>

          <Text className="text-base font-smedium mb-5 text-gray-700 w-full text-left">
            Enter New Password
          </Text>
          <TextInput
            className="w-full p-4 border font-sregular border-secondary rounded-lg mb-4 text-black"
            placeholder="At least 8 characters"
            placeholderTextColor="#999"
            value={newPassword}
            onChangeText={setNewPassword}
            secureTextEntry
          />

          <Text className="text-base font-smedium mb-5 text-gray-700 w-full text-left">
            Confirm Password
          </Text>
          <TextInput
            className="w-full p-4 border font-sregular border-secondary rounded-lg mb-10 text-black"
            placeholder="Confirm Password"
            placeholderTextColor="#999"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
          />

          {/* Submit button */}
          <TouchableOpacity
            className="absolute bottom-10 right-5 w-16 h-16 rounded-full bg-primary justify-center items-center"
            onPress={handleChangePassword}
          >
            <Icon name="arrow-forward" size={25} color="#fff" />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default forgotpassword3;
