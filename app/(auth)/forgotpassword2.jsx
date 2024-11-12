import React, { useState } from "react";
import { View, Text, TouchableOpacity, TextInput, Alert } from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import { useNavigation, useRoute } from "@react-navigation/native";
import { sendOTPEmail } from "../../lib/sendgrid"; // Import the function to send OTP email

const forgotpassword2 = () => {
  const route = useRoute();
  const { email } = route.params; // Correctly access the email parameter
  const navigation = useNavigation();
  const [otp, setOtp] = useState("");
  const [sentOtp, setSentOtp] = useState(null);

  const handleResendOTP = async () => {
    try {
      const response = await sendOTPEmail(email); // Send OTP email using SendGrid
      setSentOtp(response.otp);
      Alert.alert(
        "OTP Sent",
        `A new OTP has been sent to ${email}. Please check your email and enter the OTP to verify.`
      );
    } catch (error) {
      console.error("Error resending OTP email:", error);
      Alert.alert("Error", error.message);
    }
  };

  const handleProceedToReset = async () => {
    try {
      const doc = await admin.firestore().collection("otps").doc(email).get();
      if (doc.exists && doc.data().otp === otp) {
        Alert.alert("Success", "OTP verified successfully!");
        navigation.navigate("forgotpassword3", { email });
      } else {
        Alert.alert("Error", "Invalid OTP. Please try again.");
      }
    } catch (error) {
      console.error("Error verifying OTP:", error);
      Alert.alert("Error", error.message);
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
        We have sent an OTP to {email}. Please check your email and enter the
        OTP to verify.
      </Text>
      <TextInput
        placeholder="Enter OTP"
        className="border border-gray-300 rounded-lg p-4 text-base bg-white font-smedium w-full mb-4"
        value={otp}
        onChangeText={setOtp}
        keyboardType="numeric"
      />
      <TouchableOpacity
        className="bg-[#0883AA] p-4 rounded-lg w-full mb-4 items-center"
        onPress={handleResendOTP}
      >
        <Text className="font-sbold text-black">Resend OTP</Text>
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

export default forgotpassword2;
