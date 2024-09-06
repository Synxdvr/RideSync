import {
  Text,
  View,
  Platform,
  KeyboardAvoidingView,
  ScrollView,
  TextInput,
  TouchableOpacity,
} from "react-native";
import { useEffect, useState } from "react";
import { router } from "expo-router";

const signup = () => {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleSignUp = () => {
    if (password === confirmPassword) {
      console.log("Sign-Up Successful!");
      console.log({ firstName, lastName, email, password });
    } else {
      console.log("Passwords do not match");
    }
  };

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-1 justify-center items-center">
          <View className="flex-1 justify-center items-center">
            <Text className="text-3xl font-sbold text-primary">RideSync</Text>
          </View>
          <View className="flex-2 w-[85%]">
            <Text className="text-[25px] font-sbold text-primary mb-2">
              Create an account
            </Text>
            <TextInput
              className="w-full h-[50px] border border-secondary rounded-[10px] px-4 py-2 my-2 text-base font-smedium"
              placeholder="First Name"
              value={firstName}
              onChangeText={setFirstName}
            />
            <TextInput
              className="w-full h-[50px] border border-secondary rounded-[10px] px-4 py-2 my-2 text-base font-smedium"
              placeholder="Last Name"
              value={lastName}
              onChangeText={setLastName}
            />
            <TextInput
              className="w-full h-[50px] border border-secondary rounded-[10px] px-4 py-2 my-2 text-base font-smedium"
              placeholder="Email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
            />
            <TextInput
              className="w-full h-[50px] border border-secondary rounded-[10px] px-4 py-2 my-2 text-base font-smedium"
              placeholder="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
            <TextInput
              className="w-full h-[50px] border border-secondary rounded-[10px] px-4 py-2 my-2 text-base font-smedium"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry
            />
          </View>
          <View className="flex-1 justify-center items-center">
            <TouchableOpacity
              className="bg-primary items-center rounded-full py-[15] px-[150]"
              onPress={() => router.push("/emailverification")}
            >
              <Text className="font-smedium text-base text-white">Sign Up</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default signup;
