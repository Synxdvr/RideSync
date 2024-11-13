import React from "react";
import { View, Text, TouchableOpacity, Alert } from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import { useNavigation, useRoute } from "@react-navigation/native";
import { auth } from "../../lib/firebase"; // Import Firebase's auth

const ForgotPassword2 = () => {
  const route = useRoute();
  const { email } = route.params; // Correctly access the email parameter
  const navigation = useNavigation();

  const handleResendEmail = async () => {
    try {
      await auth.sendPasswordResetEmail(email);
      Alert.alert(
        "Email Sent",
        `A password reset email has been sent to ${email}. Please check your email to reset your password.`
      );
    } catch (error) {
      console.error("Error resending email:", error);
      Alert.alert("Error", error.message);
    }
  };

  const handleBackToLogin = () => {
    navigation.navigate("login");
  };

  return (
    <View className="flex-1 items-center justify-center p-5 bg-white">
      <TouchableOpacity
        onPress={() => navigation.goBack()}
        className="absolute top-10 left-5"
      >
        <Icon name="arrow-back" size={30} color="#333" />
      </TouchableOpacity>
      <Text className="text-3xl font-sbold text-gray-800 mb-5 mt-10 text-left w-full">
        Check Your Email
      </Text>
      <Text className="text-base font-smedium text-gray-600 mb-10 text-left w-full">
        We sent an email! Please follow the steps in the email to reset your
        password.
      </Text>
      <TouchableOpacity
        className="bg-[#0883AA] p-4 rounded-lg w-full mb-4 items-center"
        onPress={handleResendEmail}
      >
        <Text className="font-sbold text-black">Resend Email</Text>
      </TouchableOpacity>
      <TouchableOpacity
        className="bg-[#0883AA] p-4 rounded-lg w-full mb-4 items-center"
        onPress={handleBackToLogin}
      >
        <Text className="font-sbold text-black">Back to login</Text>
      </TouchableOpacity>
    </View>
  );
};

export default ForgotPassword2;
