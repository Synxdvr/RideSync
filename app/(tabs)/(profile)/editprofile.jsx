import React, { useState, useEffect } from "react";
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

const EditProfile = () => {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [editName, setEditName] = useState(false);
  const [editPassword, setEditPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [profileImage, setProfileImage] = useState(null);
  const [error, setError] = useState("");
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
          setFirstName(userData.firstName);
          setLastName(userData.lastName);
        }
      }
    };
    fetchUserData();
  }, []);

  const pickImage = () => {
    launchImageLibrary(
      {
        mediaType: "photo",
        quality: 1,
      },
      (response) => {
        if (!response.didCancel && !response.error) {
          setProfileImage(response.assets[0].uri);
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
      <ScrollView className="flex-1 bg-white">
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
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-xl font-sbold">Full Name</Text>
            <TouchableOpacity onPress={() => setEditName(!editName)}>
              <Image
                source={{
                  uri: "https://img.icons8.com/ios/50/000000/edit.png",
                }}
                className="w-6 h-6"
              />
            </TouchableOpacity>
          </View>

          {editName && (
            <View className="flex-row justify-between mb-4">
              <TextInput
                value={firstName}
                onChangeText={setFirstName}
                placeholder="First Name"
                className="flex-1 mr-2 p-2 border border-gray-300 rounded font-sregular"
              />
              <TextInput
                value={lastName}
                onChangeText={setLastName}
                placeholder="Last Name"
                className="flex-1 p-2 border border-gray-300 rounded font-sregular"
              />
            </View>
          )}

          {/* Password */}
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-xl font-sbold">Password</Text>
            <TouchableOpacity onPress={() => setEditPassword(!editPassword)}>
              <Image
                source={{
                  uri: "https://img.icons8.com/ios/50/000000/edit.png",
                }}
                className="w-6 h-6"
              />
            </TouchableOpacity>
          </View>

          {editPassword && (
            <>
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="Current Password"
                secureTextEntry
                className="mb-4 p-2 border border-gray-300 rounded font-sregular"
              />
              <TextInput
                value={newPassword}
                onChangeText={setNewPassword}
                placeholder="New Password"
                secureTextEntry
                className="mb-4 p-2 border border-gray-300 rounded font-sregular"
              />
              <TextInput
                value={confirmNewPassword}
                onChangeText={setConfirmNewPassword}
                placeholder="Confirm New Password"
                secureTextEntry
                className="mb-4 p-2 border border-gray-300 rounded font-sregular"
              />
            </>
          )}

          {/* Error message */}
          {error ? (
            <Text className="text-red-500 mb-4 font-sregular">{error}</Text>
          ) : null}

          {/* Submit Button */}
          <TouchableOpacity
            onPress={handleProfileUpdate}
            className="bg-primary py-3 rounded"
          >
            <Text className="text-white text-center font-sbold">
              Save Changes
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default EditProfile;
