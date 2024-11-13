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
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="always"
      >
        <View className="items-center flex-1 px-5 pt-24 bg-white">
          {/* Back Button */}
          <TouchableOpacity
            onPress={() => router.back()}
            className="absolute top-10 left-5"
          >
            <Icon name="arrow-back" size={30} color="#333" />
          </TouchableOpacity>

          {/* Forgot Password text */}
          <Text className="w-full mt-10 mb-5 text-3xl text-left text-gray-800 font-sbold">
            Forgot Password
          </Text>
          <Text className="w-full mb-10 text-base text-left text-gray-600 font-smedium">
            Don’t worry! It happens. Please enter the valid email address.
          </Text>

          {/* Email input */}
          <TextInput
            className="w-full p-4 text-base border border-secondary rounded-xl font-sbold"
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
          />

          {/* Send button */}
          <TouchableOpacity
            className="items-center w-full py-3 rounded-full bg-primary my-11"
            onPress={handleForgotPassword}
          >
            <Text className="text-base text-white font-sbold">Send</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default forgotpassword;
