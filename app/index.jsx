import React, { useEffect } from "react";
import { ImageBackground, View, Text, TouchableOpacity } from "react-native";
import { router } from "expo-router";
import images from "../constants/images";
import { useGlobalContext } from "../context/GlobalProvider";

const index = () => {
  const { isLogged } = useGlobalContext();

  useEffect(() => {
    if (isLogged) {
      router.replace("/home");
    }
  }, [isLogged]);

  return (
    <ImageBackground className="flex-1" source={images.image1}>
      <View className="flex-1 justify-center items-center">
        <Text className="font-sbold text-primary text-6xl">RideSync</Text>
      </View>
      <View className="flex-1" />
      <View className="flex-1 justify-center items-center">
        <TouchableOpacity
          className="bg-primary items-center rounded-[10px] py-[15] px-[150]"
          onPress={() => router.push("/getstarted")}
        >
          <Text className="font-smedium text-base">Get Started</Text>
        </TouchableOpacity>
      </View>
    </ImageBackground>
  );
};

export default index;
