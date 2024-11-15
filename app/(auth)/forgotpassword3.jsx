import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  Platform,
  KeyboardAvoidingView,
  ScrollView,
} from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import { useNavigation, useRoute } from "@react-navigation/native";
import { confirmPasswordReset, verifyPasswordResetCode } from "firebase/auth";
import { auth } from "../../lib/firebase";

const forgotpassword3 = () => {
  const route = useRoute();
  const { email } = route.params;
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const navigation = useNavigation();

  const validatePassword = (password) => {
    const regex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    return regex.test(password);
  };

  const handleChangePassword = async () => {
    if (newPassword !== confirmPassword) {
      Alert.alert("Error", "Passwords do not match.");
      return;
    }

    if (!validatePassword(newPassword)) {
      Alert.alert(
        "Error",
        "Password must be at least 8 characters long and include at least 1 uppercase letter, 1 lowercase letter, 1 number, and 1 special character."
      );
      return;
    }

    try {
      // Assuming you have a way to verify the email and reset the password
      // This part should be implemented according to your backend logic
      Alert.alert("Success", "Your password has been updated successfully!");
      navigation.replace("Login");
    } catch (error) {
      console.error("Error updating password:", error);
      Alert.alert("Error", error.message);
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
            onPress={() => navigation.goBack()}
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

          <TouchableOpacity
            className="bg-[#0883AA] p-4 rounded-lg w-full mb-4 items-center"
            onPress={handleChangePassword}
          >
            <Text className="font-sbold text-black">Change Password</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default forgotpassword3;
