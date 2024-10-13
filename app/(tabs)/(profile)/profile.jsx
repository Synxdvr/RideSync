import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  Switch,
  ScrollView,
  RefreshControl,
} from "react-native";
import { AntDesign } from "@expo/vector-icons";
import { router } from "expo-router";
import auth from "@react-native-firebase/auth";
import { useGlobalContext } from "../../../context/GlobalProvider";
import firestore from "@react-native-firebase/firestore";

const Profile = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [userData, setUserData] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const { setIsLogged, setUser } = useGlobalContext();

  const fetchUserData = async () => {
    try {
      const user = auth().currentUser;
      if (user) {
        const userDoc = await firestore()
          .collection("users")
          .doc(user.uid)
          .get();
        if (userDoc.exists) {
          setUserData(userDoc.data());
        }
      }
    } catch (error) {
      console.error("Failed to fetch user data:", error);
    }
  };

  useEffect(() => {
    fetchUserData();
  }, []);

  const handleToggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  const handleLogout = async () => {
    try {
      await auth().signOut();
      setIsLogged(false);
      setUser(null);
      router.replace("/getstarted");
    } catch (error) {
      console.error("Failed to logout:", error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchUserData();
    setRefreshing(false);
  };

  return (
    <ScrollView
      className="flex-1 bg-white"
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Profile Header */}
      <View className="items-center mt-10">
        <Image
          source={{ uri: "https://your-image-url.jpg" }}
          className="w-24 h-24 rounded-full"
        />
        {userData && (
          <>
            <Text className="text-lg font-sbold mt-4">{`${userData.firstName} ${userData.lastName}`}</Text>
            <Text className="text-sm font-sregular text-gray-500">
              {userData.email}
            </Text>
          </>
        )}
      </View>

      {/* Settings List */}
      <View className="mt-10 px-5">
        <TouchableOpacity
          className="flex-row justify-between items-center py-4"
          onPress={() => router.push("editprofile")}
        >
          <Text className="text-lg font-smedium">Edit Profile</Text>
          <AntDesign name="right" size={20} color="gray" />
        </TouchableOpacity>

        <View className="flex-row justify-between items-center py-4">
          <Text className="text-lg font-smedium">Dark Mode</Text>
          <Switch value={darkMode} onValueChange={handleToggleDarkMode} />
        </View>

        <TouchableOpacity
          className="flex-row justify-between items-center py-4"
          onPress={() => router.push("emailsettings")}
        >
          <Text className="text-lg font-smedium">Email Settings</Text>
          <AntDesign name="right" size={20} color="gray" />
        </TouchableOpacity>

        <TouchableOpacity className="flex-row justify-between items-center py-4">
          <Text className="text-lg font-smedium">Phone Settings</Text>
          <AntDesign name="right" size={20} color="gray" />
        </TouchableOpacity>

        <TouchableOpacity className="flex-row justify-between items-center py-4">
          <Text className="text-lg font-smedium">Settings</Text>
          <AntDesign name="right" size={20} color="gray" />
        </TouchableOpacity>

        {/* Additional Settings */}
        <TouchableOpacity className="flex-row justify-between items-center py-4">
          <Text className="text-lg font-smedium">Terms of Service</Text>
          <AntDesign name="infocirlceo" size={20} color="gray" />
        </TouchableOpacity>

        <TouchableOpacity className="flex-row justify-between items-center py-4">
          <Text className="text-lg font-smedium">Privacy Policy</Text>
          <AntDesign name="lock" size={20} color="gray" />
        </TouchableOpacity>
      </View>

      {/* Logout Button */}
      <View className="items-center mt-10">
        <TouchableOpacity
          className="bg-red-500 py-4 px-10 rounded-full"
          onPress={handleLogout}
        >
          <Text className="text-lg font-sbold text-white">Logout</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default Profile;
