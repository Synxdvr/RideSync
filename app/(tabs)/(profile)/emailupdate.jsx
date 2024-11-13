import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import auth from "@react-native-firebase/auth"; // Import Firebase's auth from @react-native-firebase/auth
import firestore from "@react-native-firebase/firestore"; // Import Firestore from @react-native-firebase/firestore

const EmailUpdate = () => {
  const [oldEmail, setOldEmail] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [password, setPassword] = useState(""); // Add a state for the password

  const handleUpdateEmail = async () => {
    if (!oldEmail || !newEmail || !password) {
      Alert.alert("Error", "Please fill in all fields.");
      return;
    }

    try {
      // Re-authenticate the user
      const user = auth().currentUser;
      const credential = auth.EmailAuthProvider.credential(oldEmail, password);
      await user.reauthenticateWithCredential(credential);

      // Reload user to check if the new email is verified
      await user.reload();
      if (user.emailVerified) {
        // Update the email address in Firestore
        const userRef = firestore().collection("users").doc(user.uid);
        await userRef.update({
          email: newEmail,
          updatedAt: firestore.FieldValue.serverTimestamp(),
        });

        Alert.alert(
          "Email Updated",
          `Your email address has been updated to ${newEmail}.`
        );
      } else {
        Alert.alert(
          "Email Not Verified",
          "Your new email address is not verified yet. Please check your inbox."
        );
      }
    } catch (error) {
      console.error("Error updating email:", error);
      Alert.alert("Error", error.message);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <View className="mb-6">
          {/* Old Email */}
          <View className="mb-4">
            <Text className="font-smedium text-base mb-2">Old Email</Text>
            <TextInput
              placeholder="Enter your old email"
              className="border border-gray-300 rounded-lg p-4 text-base bg-white font-smedium"
              value={oldEmail}
              onChangeText={setOldEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
          </View>

          {/* Password */}
          <View className="mb-4">
            <Text className="font-smedium text-base mb-2">Password</Text>
            <TextInput
              placeholder="Enter your password"
              className="border border-gray-300 rounded-lg p-4 text-base bg-white font-smedium"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>

          {/* New Email */}
          <View>
            <Text className="font-smedium text-base mb-2">New Email</Text>
            <TextInput
              placeholder="Enter your new email"
              className="border border-gray-300 rounded-lg p-4 text-base bg-white font-smedium"
              value={newEmail}
              onChangeText={setNewEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
          </View>
          <View className="items-center mt-6">
            <TouchableOpacity
              className="bg-[#0883AA] p-4 rounded-lg w-full mb-4 items-center"
              onPress={handleUpdateEmail}
            >
              <Text className="font-sbold text-black">Update Email</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default EmailUpdate;
