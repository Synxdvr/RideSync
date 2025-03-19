import React, { useEffect, useState, useContext } from "react";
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
import TAndCProfile from "../../../components/TAndCProfile";
import PrivacyPolicyProfile from "../../../components/PrivacyPolicyProfile";
import { DarkModeContext } from "../../../context/Darkmode";
import { SafeAreaView } from "react-native-safe-area-context";
import { LogoutConfirmation } from "../../../components";
import { useFocusEffect } from "@react-navigation/native";

const Profile = () => {
  const { darkMode, toggleDarkMode } = useContext(DarkModeContext);
  const [userData, setUserData] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const { setIsLogged, setUser } = useGlobalContext();
  const [profileImage, setProfileImage] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [termsModalVisible, setTermsModalVisible] = useState(false);
  const [privacyModalVisible, setPrivacyModalVisible] = useState(false);

  const fetchUserData = async () => {
    try {
      const currentUser = auth().currentUser;
      if (currentUser) {
        const userDoc = await firestore()
          .collection("users")
          .doc(currentUser.uid)
          .get();
        if (userDoc.exists) {
          const userData = userDoc.data();
          setUserData(userData);
          setProfileImage(
            userData.profileImage ||
              "https://icon-library.com/images/default-profile-icon/default-profile-icon-5.jpg"
          ); // Set the profile image URL
        }
      }
    } catch (error) {
      console.error("Failed to fetch user data:", error);
    }
  };

  useEffect(() => {
    fetchUserData();
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      fetchUserData();
    }, [])
  );

  const confirmLogout = () => {
    setModalVisible(true);
  };

  const handleConfirmLogout = () => {
    setModalVisible(false);
    handleLogout();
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
      className={`flex-1 transition-colors duration-500 ease-in-out ${
        darkMode ? "bg-darkmode" : "bg-white"
      }`}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Profile Header */}
      <SafeAreaView className="items-center mt-10 transition-colors duration-500 ease-in-out">
        {profileImage ? (
          <Image
            source={{ uri: profileImage }}
            className="w-24 h-24 rounded-full"
          />
        ) : (
          <Image
            source={{
              uri: "https://icon-library.com/images/default-profile-icon/default-profile-icon-5.jpg",
            }}
            className="w-24 h-24 rounded-full"
          />
        )}
        {userData && (
          <>
            <Text
              className={`mt-4 text-lg font-sbold transition-colors duration-500 ease-in-out ${
                darkMode ? "text-white" : "text-black"
              }`}
            >{`${userData.firstName} ${userData.lastName}`}</Text>
            <Text
              className={`text-sm font-sregular transition-colors duration-500 ease-in-out ${
                darkMode ? "text-gray-400" : "text-gray-500"
              }`}
            >
              {userData.email}
            </Text>
            {userData.vehicleType && (
              <Text
                className={`text-sm font-sregular transition-colors duration-500 ease-in-out ${
                  darkMode ? "text-gray-400" : "text-gray-500"
                }`}
              >
                {userData.vehicleType} User
              </Text>
            )}
          </>
        )}
      </SafeAreaView>

      {/* Settings List */}
      <View className="px-5 mt-10 transition-colors duration-500 ease-in-out">
        <TouchableOpacity
          className="flex-row items-center justify-between py-4 transition-colors duration-500 ease-in-out"
          onPress={() => router.push("editprofile")}
        >
          <Text
            className={`text-lg font-smedium transition-colors duration-500 ease-in-out ${
              darkMode ? "text-white" : "text-black"
            }`}
          >
            Edit Profile
          </Text>
          <AntDesign
            name="right"
            size={20}
            color={darkMode ? "white" : "gray"}
          />
        </TouchableOpacity>

        <View className="flex-row items-center justify-between py-4 transition-colors duration-500 ease-in-out">
          <Text
            className={`text-lg font-smedium transition-colors duration-500 ease-in-out ${
              darkMode ? "text-white" : "text-black"
            }`}
          >
            Dark Mode
          </Text>
          <Switch
            value={darkMode}
            onValueChange={toggleDarkMode}
            trackColor={{ false: "gray", true: "#0883AA" }}
            thumbColor={darkMode ? "#2CA8A8" : "#0883AA"}
          />
        </View>

        <TouchableOpacity
          className="flex-row items-center justify-between py-4 transition-colors duration-500 ease-in-out"
          onPress={() => router.push("emailsettings")}
        >
          <Text
            className={`text-lg font-smedium transition-colors duration-500 ease-in-out ${
              darkMode ? "text-white" : "text-black"
            }`}
          >
            Email Settings
          </Text>
          <AntDesign
            name="right"
            size={20}
            color={darkMode ? "white" : "gray"}
          />
        </TouchableOpacity>

        <TouchableOpacity
          className="flex-row items-center justify-between py-4 transition-colors duration-500 ease-in-out"
          onPress={() => router.push("settings")}
        >
          <Text
            className={`text-lg font-smedium transition-colors duration-500 ease-in-out ${
              darkMode ? "text-white" : "text-black"
            }`}
          >
            Settings
          </Text>
          <AntDesign
            name="right"
            size={20}
            color={darkMode ? "white" : "gray"}
          />
        </TouchableOpacity>

        {/* Additional Settings */}
        <TouchableOpacity
          className="flex-row items-center justify-between py-4 transition-colors duration-500 ease-in-out"
          onPress={() => setTermsModalVisible(true)}
        >
          <Text
            className={`text-lg font-smedium transition-colors duration-500 ease-in-out ${
              darkMode ? "text-white" : "text-black"
            }`}
          >
            Terms of Service
          </Text>
          <AntDesign
            name="infocirlceo"
            size={20}
            color={darkMode ? "white" : "gray"}
          />
        </TouchableOpacity>

        <TouchableOpacity
          className="flex-row items-center justify-between py-4 transition-colors duration-500 ease-in-out"
          onPress={() => setPrivacyModalVisible(true)}
        >
          <Text
            className={`text-lg font-smedium transition-colors duration-500 ease-in-out ${
              darkMode ? "text-white" : "text-black"
            }`}
          >
            Privacy Policy
          </Text>
          <AntDesign
            name="lock"
            size={20}
            color={darkMode ? "white" : "gray"}
          />
        </TouchableOpacity>
      </View>

      {/* Logout Button */}
      <View className="items-center mt-10 transition-colors duration-500 ease-in-out">
        <TouchableOpacity
          className="px-10 py-4 transition-colors duration-500 ease-in-out bg-red-500 rounded-full"
          onPress={confirmLogout}
        >
          <Text className="text-lg text-white font-sbold">Logout</Text>
        </TouchableOpacity>
      </View>
      <LogoutConfirmation
        visible={modalVisible}
        onCancel={() => setModalVisible(false)}
        onConfirm={handleConfirmLogout}
      />
      <TAndCProfile
        visible={termsModalVisible}
        onCancel={() => setTermsModalVisible(false)}
      />
      <PrivacyPolicyProfile
        visible={privacyModalVisible}
        onCancel={() => setPrivacyModalVisible(false)}
      />
    </ScrollView>
  );
};

export default Profile;
