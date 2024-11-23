import React, { useEffect } from "react";
import { ImageBackground, View, Text, TouchableOpacity } from "react-native";
import { router } from "expo-router";
import images from "../constants/images";
import auth from "@react-native-firebase/auth";
import { useGlobalContext } from "../context/GlobalProvider";
import "@react-native-firebase/auth";

const index = () => {
  const { isLogged } = useGlobalContext();

  // useEffect(() => {
  //   if (isLogged) {
  //     router.replace("/home");
  //   }
  // }, [isLogged]);

  useEffect(() => {
    const checkEmailVerified = async () => {
      const user = auth().currentUser;
      if (user && !user.emailVerified) {
        await user.reload(); // Reload to get the latest user info
      }
      if (user && user.emailVerified && isLogged) {
        router.replace("/home");
      }
    };

    checkEmailVerified();
  }, [isLogged]);
  return (
    <ImageBackground className="flex-1" source={images.image1}>
      <View className="items-center justify-center flex-1">
        <Text className="text-6xl font-sbold text-primary">RideSync</Text>
      </View>
      <View className="flex-1" />
      <View className="items-center justify-center flex-1">
        <TouchableOpacity
          className="bg-primary items-center rounded-[10px] py-[15] px-[150]"
          onPress={() => router.push("/getstarted")}
        >
          <Text className="text-base font-smedium">Get Started</Text>
        </TouchableOpacity>
      </View>
    </ImageBackground>
  );
};

export default index;
