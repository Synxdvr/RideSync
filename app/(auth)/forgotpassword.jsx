import {
  Text,
  View,
  Platform,
  KeyboardAvoidingView,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import { router } from "expo-router";
import { useState } from "react";

const forgotpassword = () => {
  const [email, setEmail] = useState("");

  const handleForgotPassword = () => {
    router.push("/forgotpassword2");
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
            onPress={() => router.back()}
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

          {/* Email input */}
          <TextInput
            className="w-full p-4 border border-secondary rounded-xl text-base font-sbold"
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
          />

          {/* Send button */}
          <TouchableOpacity
            className="w-full py-3 bg-primary rounded-full items-center my-11"
            onPress={handleForgotPassword}
          >
            <Text className="text-white text-base font-sbold">Send</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default forgotpassword;
