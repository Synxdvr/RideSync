import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, Alert, Linking } from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import { useNavigation, useRoute } from "@react-navigation/native";
import auth from "@react-native-firebase/auth";

const ForgotPassword2 = () => {
  const route = useRoute();
  const { email } = route.params; // Correctly access the email parameter
  const navigation = useNavigation();
  const [oobCode, setOobCode] = useState(null);

  useEffect(() => {
    console.log("Email passed from route params:", email); // Log email
    const getInitialUrl = async () => {
      const url = await Linking.getInitialURL();
      if (url) {
        console.log("Received URL:", url); // Log the full URL
        const urlParams = new URL(url).searchParams;
        const code = urlParams.get("oobCode");
        console.log("Extracted oobCode from URL:", code); // Log oobCode
        setOobCode(code);
      } else {
        console.log("No initial URL found."); // Log if no URL is present
      }
    };

    getInitialUrl();
  }, []);

  const handleResendVerificationEmail = async () => {
    try {
      console.log("Attempting to resend email to:", email); // Log email before sending
      await auth().sendPasswordResetEmail(email, {
        handleCodeInApp: true,
        url: "https://ridesync.page.link/resetpass?mode=resetPassword&oobCode=abc123", // Ensure dynamic link is configured properly
      });
      Alert.alert(
        "Verification Email Resent",
        `A verification email has been resent to ${email}. Please check your email and follow the instructions to reset your password.`
      );
    } catch (error) {
      console.error("Error resending verification email:", error); // Log error
      Alert.alert("Error", error.message);
    }
  };
  const handleProceedToReset = () => {
    console.log("oobCode to be used for reset:", oobCode); // Log oobCode
    if (oobCode) {
      navigation.navigate("forgotpassword3", { email, oobCode });
    } else {
      Alert.alert("Error", "Please verify your email before proceeding.");
    }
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
        We have sent a password reset link to {email}. Please check your email
        and follow the instructions to reset your password.
      </Text>
      <TouchableOpacity
        className="bg-[#0883AA] p-4 rounded-lg w-full mb-4 items-center"
        onPress={handleResendVerificationEmail}
      >
        <Text className="font-sbold text-black">Resend Verification Email</Text>
      </TouchableOpacity>
      <TouchableOpacity
        className="bg-[#0883AA] p-4 rounded-lg w-full mb-4 items-center"
        onPress={handleProceedToReset}
      >
        <Text className="font-sbold text-black">Proceed to Reset Password</Text>
      </TouchableOpacity>
    </View>
  );
};

export default ForgotPassword2;
