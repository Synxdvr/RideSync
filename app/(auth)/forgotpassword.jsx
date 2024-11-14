import React, { useState } from "react";
import {
  Text,
  View,
  Platform,
  KeyboardAvoidingView,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import { useNavigation } from "@react-navigation/native";
import { auth } from "../../lib/firebase"; // Import Firebase's auth
import { sendPasswordResetEmail } from "@react-native-firebase/auth";

const forgotpassword = () => {
  const [email, setEmail] = useState("");
  const navigation = useNavigation();

  const handleForgotPassword = async () => {
    if (!email) {
      Alert.alert("Error", "Please enter your email.");
      return;
    }

    try {
      await sendPasswordResetEmail(auth(), email.trim().toLowerCase());
      Alert.alert(
        "Verification Email Sent",
        `A verification email has been sent to ${email}. Please check your email and follow the instructions to reset your password.`
      );
      navigation.navigate("forgotpassword2", { email });
    } catch (error) {
      console.error("Error sending password reset email:", error);
      Alert.alert("Error", error.message);
    }
  };

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-1 items-center px-5 pt-24 bg-white">
          {/* Back Button */}
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            className="absolute top-10 left-5"
          >
            <Icon name="arrow-back" size={30} color="#333" />
          </TouchableOpacity>

          {/* Forgot Password text */}
          <Text className="text-3xl font-sbold text-gray-800 mb-5 mt-10 text-left w-full">
            Forgot Password
          </Text>
          <Text className="text-base font-smedium text-gray-600 mb-10 text-left w-full">
            Don’t worry! It happens. Please enter the valid email address.
          </Text>

          {/* Email Input */}
          <TextInput
            placeholder="Enter your email"
            className="border border-gray-300 rounded-lg p-4 text-base bg-white font-smedium w-full mb-4"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />

          {/* Submit Button */}
          <TouchableOpacity
            className="bg-[#0883AA] p-4 rounded-lg w-full mb-4 items-center"
            onPress={handleForgotPassword}
          >
            <Text className="font-sbold text-black">Next</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default forgotpassword;
