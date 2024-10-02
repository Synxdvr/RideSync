import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  ScrollView,
  Alert,
} from "react-native";
import auth from "@react-native-firebase/auth";
import "@react-native-firebase/app";
import { useGlobalContext } from "../../../context/GlobalProvider";
import { launchImageLibrary } from "react-native-image-picker";

const EditProfile = () => {
  const [selectedVehicle, setSelectedVehicle] = useState("Car");
  const [profileImage, setProfileImage] = useState(null);
  const [fullName, setFullName] = useState("");
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const { currentUser } = useGlobalContext();

  useEffect(() => {
    const user = auth().currentUser;
    if (user) {
      setFullName(currentUser?.fullName || ""); // Set current user's full name
    }
  }, [currentUser]);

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

  const handleSubmit = async () => {
    // Check if new password matches confirm password
    if (newPassword !== confirmPassword) {
      Alert.alert("Error", "New password and confirm password do not match.");
      return;
    }

    const user = auth().currentUser;

    try {
      // Check the old password (you can implement a custom method to validate the old password here)
      // For simplicity, assuming you just validate by re-signing in
      await auth().signInWithEmailAndPassword(user.email, oldPassword);

      // Update the user's password
      await user.updatePassword(newPassword);

      // Update the user's name in your database (Firestore, etc.)
      // Example: await firestore().collection('users').doc(user.uid).update({ fullName });

      Alert.alert("Success", "Profile updated successfully!");
    } catch (error) {
      Alert.alert("Error", error.message);
    }
  };

  return (
    <ScrollView className="flex-1 bg-white">
      <View className="px-6 py-8">
        {/* Profile Image */}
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
                source={{ uri: "https://img.icons8.com/ios/50/000000/add.png" }}
                className="w-12 h-12"
              />
            )}
          </TouchableOpacity>
        </View>

        {/* Form */}
        <View className="space-y-4">
          {/* Full Name */}
          <View>
            <Text className="font-smedium text-sm mb-2">Full Name</Text>
            <TextInput
              placeholder="Full Name"
              value={fullName}
              onChangeText={setFullName}
              className="border border-gray-300 rounded-lg p-4 text-sm font-smedium"
            />
          </View>

          {/* Old Password */}
          <View>
            <Text className="font-smedium text-sm mb-2">Old Password</Text>
            <TextInput
              placeholder="Old Password"
              secureTextEntry
              value={oldPassword}
              onChangeText={setOldPassword}
              className="border border-gray-300 rounded-lg p-4 text-sm font-smedium"
            />
          </View>

          {/* Create New Password */}
          <View>
            <Text className="font-smedium text-sm mb-2">
              Create New Password
            </Text>
            <TextInput
              placeholder="Create New Password"
              secureTextEntry
              value={newPassword}
              onChangeText={setNewPassword}
              className="border border-gray-300 rounded-lg p-4 text-sm font-smedium"
            />
          </View>

          {/* Confirm New Password */}
          <View>
            <Text className="font-smedium text-sm mb-2">
              Confirm New Password
            </Text>
            <TextInput
              placeholder="Confirm New Password"
              secureTextEntry
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              className="border border-gray-300 rounded-lg p-4 text-sm font-smedium"
            />
          </View>
        </View>

        {/* Vehicle Selection */}
        <Text className="mt-4 font-smedium text-sm">Select Vehicle</Text>
        <View className="flex-row justify-around mt-2">
          {["Car", "Motorcycle", "Bike"].map((vehicle) => (
            <TouchableOpacity
              key={vehicle}
              className="flex-row items-center"
              onPress={() => setSelectedVehicle(vehicle)}
            >
              <View
                className={`h-6 w-6 rounded-full border-2 ${
                  selectedVehicle === vehicle
                    ? "border-blue-500"
                    : "border-gray-300"
                } items-center justify-center mr-2`}
              >
                {selectedVehicle === vehicle && (
                  <View className="w-3 h-3 bg-blue-500 rounded-full" />
                )}
              </View>
              <Text className="text-sm font-smedium">{vehicle}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          className="bg-[#BCCEF8] mt-6 rounded-lg py-4 items-center"
          onPress={handleSubmit}
        >
          <Text className="font-sbold text-white text-lg">SUBMIT</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default EditProfile;
