import {
  Text,
  View,
  Platform,
  KeyboardAvoidingView,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from "react-native";
import { useState } from "react";
import Icon from "react-native-vector-icons/Ionicons";
import { router } from "expo-router";

const forgotpassword2 = () => {
  const [code, setCode] = useState(["", "", "", "", ""]);
  const [timer, setTimer] = useState("1:00");

  const handleCodeChange = (text, index) => {
    const newCode = [...code];
    newCode[index] = text;
    setCode(newCode);
  };

  const handleSubmit = () => {
    console.log("Verification Code entered:", code.join(""));
    router.push("/forgotpassword3");
  };

  const handleResendCode = () => {
    console.log("Resend code clicked");
  };

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-1 items-center px-5 pt-24">
          {/* Back button */}
          <TouchableOpacity
            onPress={() => router.back()}
            className="absolute top-10 left-5"
          >
            <Icon name="arrow-back" size={30} color="#333" />
          </TouchableOpacity>

          <Text className="text-3xl font-sbold text-gray-800 my-10 text-left w-full">
            Enter Verification Code
          </Text>

          <View className="flex-row justify-between w-4/5 mb-8">
            {code.map((digit, index) => (
              <TextInput
                key={index}
                className="w-12 h-12 border border-secondary rounded-md text-center text-lg font-sbold text-gray-800"
                keyboardType="numeric"
                maxLength={1}
                value={digit}
                onChangeText={(text) => handleCodeChange(text, index)}
              />
            ))}
          </View>

          <Text className="text-sm text-gray-600 mb-6">{timer}</Text>

          <Text className="text-sm text-gray-600 mb-8">
            If you didn’t receive the code,{" "}
            <Text
              className="text-red-500 font-sbold"
              onPress={handleResendCode}
            >
              Resend
            </Text>
          </Text>

          <TouchableOpacity
            className="w-full py-3 bg-primary rounded-full items-center mb-4"
            onPress={handleSubmit}
          >
            <Text className="text-white text-base font-sbold">Submit</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default forgotpassword2;
