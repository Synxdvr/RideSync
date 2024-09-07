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
import Ionicons from "@expo/vector-icons/Ionicons";
import auth from "@react-native-firebase/auth";

const signup = () => {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleSignUp = async () => {
    if (password === confirmPassword) {
      console.log("Sign-Up Successful!");
      console.log({ firstName, lastName, email, password });
      router.push("/emailverification");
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
              className="w-full h-[50px] border border-secondary rounded-lg px-4 py-2 my-2 text-base font-smedium"
              placeholder="First Name"
              value={firstName}
              onChangeText={setFirstName}
            />
            <TextInput
              className="w-full h-[50px] border border-secondary rounded-lg px-4 py-2 my-2 text-base font-smedium"
              placeholder="Last Name"
              value={lastName}
              onChangeText={setLastName}
            />
            <TextInput
              className="w-full h-[50px] border border-secondary rounded-lg px-4 py-2 my-2 text-base font-smedium"
              placeholder="Email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
            />
            <View className="relative w-full">
              <TextInput
                className="w-full h-[50px] border border-secondary rounded-lg px-4 py-2 my-2 text-base font-smedium"
                placeholder="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/4 p-3 -translate-y-2"
              >
                <Text>
                  {showPassword ? (
                    <Ionicons name="eye" size={24} color="black" />
                  ) : (
                    <Ionicons name="eye-off" size={24} color="black" />
                  )}
                </Text>
              </TouchableOpacity>
            </View>
            <View className="relative w-full">
              <TextInput
                className="w-full h-[50px] border border-secondary rounded-lg px-4 py-2 my-2 text-base font-smedium"
                placeholder="Confirm Password"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showConfirmPassword}
              />
              <TouchableOpacity
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/4 p-3 -translate-y-2"
              >
                <Text>
                  {showConfirmPassword ? (
                    <Ionicons name="eye" size={24} color="black" />
                  ) : (
                    <Ionicons name="eye-off" size={24} color="black" />
                  )}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
          <View className="flex-1 justify-center items-center">
            <TouchableOpacity
              className="bg-primary items-center rounded-full py-[15] px-[150]"
              onPress={handleSignUp}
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
