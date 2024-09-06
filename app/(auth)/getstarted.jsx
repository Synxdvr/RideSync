import { Text, View, Image, TouchableOpacity } from "react-native";
import { router } from "expo-router";
import Vectors from "../../constants/images";

const getstarted = () => {
  return (
    <View className="flex-1 justify-center items-center">
      <View className="flex-1 justify-center items-center">
        <Text className="font-sbold text-primary text-3xl">RideSync</Text>
      </View>
      <View className="flex-2 justify-center items-center">
        <Text className="font-sbold text-4xl">Plan your rides with us</Text>
        <Image className="w-[350px] h-[250]" source={Vectors.intro} />
      </View>
      <View className="flex-1 justify-center items-center">
        <TouchableOpacity
          className="bg-primary py-[15] px-[150] rounded-[25px] items-center mb-5"
          onPress={() => router.push("/signup")}
        >
          <Text className="font-sbold text-base text-white">Sign up</Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="bg-white border-primary border py-[13] px-[155] rounded-[25px] items-center"
          onPress={() => router.push("/login")}
        >
          <Text className="font-sbold text-base">Login</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default getstarted;
