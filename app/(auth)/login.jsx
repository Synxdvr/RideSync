import {
  Text,
  View,
  Platform,
  KeyboardAvoidingView,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
} from "react-native";
import { useState } from "react";
import { router } from "expo-router";
import Vectors from "../../constants/images";

const signin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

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
            <Text className="text-2xl font-sbold text-primary mb-2">Login</Text>
            <TextInput
              className="w-full h-[60px] border border-secondary rounded-xl px-4 my-2 text-base font-sbold"
              placeholder="Email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
            />
            <TextInput
              className="w-full h-[60px] border border-secondary rounded-xl px-4 my-2 text-base font-sbold"
              placeholder="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
            <TouchableOpacity onPress={() => router.push("/forgotpassword")}>
              <Text className="font-smedium text-left">
                Forgot your password?
              </Text>
            </TouchableOpacity>
            <View className="flex-row items-center my-5">
              <View className="flex-1 h-[1px] bg-gray-700" />
              <Text className="mx-3 text-base text-border">or</Text>
              <View className="flex-1 h-[1px] bg-gray-700" />
            </View>
            <View className="flex-row justify-center items-center">
              <Image
                source={Vectors.google}
                className="w-[40px] h-[40px] mx-[15px] my-[15px]"
              />
              <Image
                source={Vectors.facebook}
                className="w-[40px] h-[40px] mx-[15px] my-[15px]"
              />
            </View>
            <View className="flex-row justify-center items-center mt-5">
              <Text className="text-base text-gray-700 font-sbold">
                Don't have an account?
              </Text>
              <TouchableOpacity onPress={() => router.push("/signup")}>
                <Text className="text-base text-primary font-sbold ml-1">
                  Sign Up
                </Text>
              </TouchableOpacity>
            </View>
          </View>
          <View className="flex-1 justify-center items-center">
            <TouchableOpacity
              className="bg-primary items-center rounded-full py-[15] px-[150]"
              onPress={() => router.push("/home")}
            >
              <Text className="font-sbold text-base text-white">Login</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default signin;
