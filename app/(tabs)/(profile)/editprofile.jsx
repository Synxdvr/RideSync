import React, { useState, useEffect, useContext } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
  Alert,
} from "react-native";
import auth from "@react-native-firebase/auth";
import firestore from "@react-native-firebase/firestore";
import { launchImageLibrary } from "react-native-image-picker";
import { DarkModeContext } from "../../../context/Darkmode";
import Feather from "@expo/vector-icons/Feather";
import storage from "@react-native-firebase/storage";

const EditProfile = () => {
  const { darkMode } = useContext(DarkModeContext);
  const [initialFirstName, setInitialFirstName] = useState("");
  const [initialLastName, setInitialLastName] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [editName, setEditName] = useState(false);
  const [editPassword, setEditPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [profileImage, setProfileImage] = useState(null);
  const [error, setError] = useState("");
  const [isSaveDisabled, setIsSaveDisabled] = useState(true);
  const currentUser = auth().currentUser;

  useEffect(() => {
    const fetchUserData = async () => {
      if (currentUser) {
        const userDoc = await firestore()
          .collection("users")
          .doc(currentUser.uid)
          .get();
        if (userDoc.exists) {
          const userData = userDoc.data();
          setInitialFirstName(userData.firstName);
          setInitialLastName(userData.lastName);
          setFirstName(userData.firstName);
          setLastName(userData.lastName);
        }
      }
    };
    fetchUserData();
  }, [currentUser]);

  useEffect(() => {
    const isFormChanged =
      firstName.trim() !== initialFirstName.trim() ||
      lastName.trim() !== initialLastName.trim() ||
      password.trim() !== "" ||
      newPassword.trim() !== "" ||
      confirmNewPassword.trim() !== "";
    setIsSaveDisabled(!isFormChanged);
  }, [firstName, lastName, password, newPassword, confirmNewPassword]);

  const pickImage = () => {
    launchImageLibrary(
      {
        mediaType: "photo",
        quality: 1,
      },
      async (response) => {
        if (!response.didCancel && !response.error) {
          const uri = response.assets[0].uri;
          setProfileImage(uri);

          // Upload the image to Firebase Storage
          const uploadUri = uri.replace("file://", "");
          const storageRef = storage().ref(`profileImages/${currentUser.uid}`);
          await storageRef.putFile(uploadUri);

          // Get the download URL
          const downloadUrl = await storageRef.getDownloadURL();

          // Save the download URL in Firestore
          await firestore()
            .collection("users")
            .doc(currentUser.uid)
            .update({ profileImage: downloadUrl });
        }
      }
    );
  };

  const reauthenticateUser = async () => {
    const credentials = auth.EmailAuthProvider.credential(
      currentUser.email,
      password
    );
    try {
      await currentUser.reauthenticateWithCredential(credentials);
      console.log("Reauthenticated successfully.");
    } catch (error) {
      console.error("Error reauthenticating:", error);
      setError("Reauthentication failed. Please try again.");
      throw error;
    }
  };

  const handleProfileUpdate = async () => {
    setError("");

    if (newPassword && newPassword !== confirmNewPassword) {
      setError("New passwords do not match.");
      return;
    }

    try {
      const updates = {};

      if (firstName) updates.firstName = firstName;
      if (lastName) updates.lastName = lastName;

      if (Object.keys(updates).length > 0) {
        await firestore()
          .collection("users")
          .doc(currentUser.uid)
          .update(updates);
      }

      if (password && newPassword) {
        await reauthenticateUser();
        await currentUser.updatePassword(newPassword);
        console.log("Password updated successfully.");
      }

      Alert.alert("Success", "Profile updated successfully.");

      // Fetch updated user data
      const userDoc = await firestore()
        .collection("users")
        .doc(currentUser.uid)
        .get();
      if (userDoc.exists) {
        const userData = userDoc.data();
        setInitialFirstName(userData.firstName);
        setInitialLastName(userData.lastName);
        setFirstName(userData.firstName);
        setLastName(userData.lastName);
      }

      // Reset form fields to initial values
      setPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      setIsSaveDisabled(true);
    } catch (error) {
      console.error("Error updating profile:", error);
      if (error.code === "auth/requires-recent-login") {
        setError(
          "This operation requires recent authentication. Please log in again."
        );
      } else {
        setError("An error occurred while updating the profile.");
      }
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1"
    >
      <ScrollView className={`flex-1 ${darkMode ? "bg-darkmode" : "bg-white"}`}>
        <View className="px-6 py-8">
          <View className="items-center mb-6">
            <TouchableOpacity
              className="bg-[#E6F0FA] rounded-full p-4"
              onPress={pickImage}
            >
              {profileImage ? (
                <Image
                  source={{ uri: profileImage }}
                  className="w-12 h-12 rounded-full"
                />
              ) : (
                <Image
                  source={{
                    uri: "https://img.icons8.com/ios/50/000000/add.png",
                  }}
                  className="w-12 h-12"
                />
              )}
            </TouchableOpacity>
          </View>

          {/* Full Name */}
          <View className="flex-row items-center justify-between mb-4">
            <Text
              className={`text-xl font-sbold ${
                darkMode ? "text-white" : "text-black"
              }`}
            >
              Full Name
            </Text>
            <TouchableOpacity onPress={() => setEditName(!editName)}>
              <Feather
                name="edit"
                size={24}
                color={`${darkMode ? "white" : "black"}`}
              />
            </TouchableOpacity>
          </View>

          {editName && (
            <View className="flex-row justify-between mb-4">
              <TextInput
                value={firstName}
                onChangeText={setFirstName}
                placeholder="First Name"
                maxLength={15}
                className={`flex-1 p-2 mr-2 border border-gray-300 rounded font-sregular ${
                  darkMode ? "text-white" : "text-black"
                }`}
              />
              <TextInput
                value={lastName}
                onChangeText={setLastName}
                placeholder="Last Name"
                maxLength={25}
                className={`flex-1 p-2 border border-gray-300 rounded font-sregular ${
                  darkMode ? "text-white" : "text-black"
                }`}
              />
            </View>
          )}

          {/* Password */}
          <View className="flex-row items-center justify-between mb-4">
            <Text
              className={`text-xl font-sbold ${
                darkMode ? "text-white" : "text-black"
              }`}
            >
              Password
            </Text>
            <TouchableOpacity onPress={() => setEditPassword(!editPassword)}>
              <Feather
                name="edit"
                size={24}
                color={`${darkMode ? "white" : "black"}`}
              />
            </TouchableOpacity>
          </View>

          {editPassword && (
            <>
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="Current Password"
                placeholderTextColor={darkMode ? "white" : "black"}
                secureTextEntry
                className={`p-2 mb-4 border border-gray-300 rounded font-sregular ${
                  darkMode ? "text-white" : "text-black"
                }`}
              />
              <TextInput
                value={newPassword}
                onChangeText={setNewPassword}
                placeholder="New Password"
                placeholderTextColor={darkMode ? "white" : "black"}
                secureTextEntry
                className="p-2 mb-4 border border-gray-300 rounded font-sregular"
              />
              <TextInput
                value={confirmNewPassword}
                onChangeText={setConfirmNewPassword}
                placeholder="Confirm New Password"
                placeholderTextColor={darkMode ? "white" : "black"}
                secureTextEntry
                className="p-2 mb-4 border border-gray-300 rounded font-sregular"
              />
            </>
          )}

          {/* Error message */}
          {error ? (
            <Text className="mb-4 text-red-500 font-sregular">{error}</Text>
          ) : null}

          {/* Submit Button */}
          <TouchableOpacity
            onPress={handleProfileUpdate}
            className={`py-3 rounded ${
              isSaveDisabled ? "bg-gray-400" : "bg-primary"
            }`}
            disabled={isSaveDisabled}
          >
            <Text className="text-center text-white font-sbold">
              Save Changes
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default EditProfile;