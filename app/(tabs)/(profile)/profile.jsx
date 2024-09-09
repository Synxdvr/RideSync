import { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  Switch,
  ScrollView,
} from "react-native";
import { AntDesign } from "@expo/vector-icons";
import { useRouter } from "expo-router";

const Profile = () => {
  const router = useRouter();
  const [darkMode, setDarkMode] = useState(false);

  const handleToggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  return (
    <ScrollView className="flex-1 bg-white">
      {/* Profile Header */}
      <View className="items-center mt-10">
        <Image
          source={{ uri: "https://your-image-url.jpg" }}
          className="w-24 h-24 rounded-full"
        />
        <Text className="text-lg font-bold mt-4">Steve de Vera</Text>
        <Text className="text-sm text-gray-500">stib@gmail.com</Text>
      </View>

      {/* Settings List */}
      <View className="mt-10 px-5">
        <TouchableOpacity
          className="flex-row justify-between items-center py-4"
          onPress={() => router.push("editprofile")}
        >
          <Text className="text-lg">Edit Profile</Text>
          <AntDesign name="right" size={20} color="gray" />
        </TouchableOpacity>

        <View className="flex-row justify-between items-center py-4">
          <Text className="text-lg">Dark Mode</Text>
          <Switch value={darkMode} onValueChange={handleToggleDarkMode} />
        </View>

        <TouchableOpacity className="flex-row justify-between items-center py-4">
          <Text className="text-lg">Email Settings</Text>
          <AntDesign name="right" size={20} color="gray" />
        </TouchableOpacity>

        <TouchableOpacity className="flex-row justify-between items-center py-4">
          <Text className="text-lg">Phone Settings</Text>
          <AntDesign name="right" size={20} color="gray" />
        </TouchableOpacity>

        <TouchableOpacity className="flex-row justify-between items-center py-4">
          <Text className="text-lg">Settings</Text>
          <AntDesign name="right" size={20} color="gray" />
        </TouchableOpacity>

        {/* Additional Settings */}
        <TouchableOpacity className="flex-row justify-between items-center py-4">
          <Text className="text-lg">Terms of Service</Text>
          <AntDesign name="infocirlceo" size={20} color="gray" />
        </TouchableOpacity>

        <TouchableOpacity className="flex-row justify-between items-center py-4">
          <Text className="text-lg">Privacy Policy</Text>
          <AntDesign name="lock" size={20} color="gray" />
        </TouchableOpacity>
      </View>

      {/* Logout Button */}
      <View className="items-center mt-10">
        <TouchableOpacity className="bg-red-500 py-4 px-10 rounded-full">
          <Text className="text-lg font-bold text-white">Logout</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default Profile;
