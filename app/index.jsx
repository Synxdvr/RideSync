import { ImageBackground, View, Text, TouchableOpacity } from "react-native";
import { Redirect, router } from "expo-router";

const index = () => {
  return (
    <ImageBackground
      className="flex-1"
      source={require("../assets/images/image1.jpg")}
    >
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
