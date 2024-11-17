import React, { useState, useContext } from "react";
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
import { DarkModeContext } from "../../../context/Darkmode";

const EmailUpdate = () => {
  const { darkMode } = useContext(DarkModeContext);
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
    <SafeAreaView className={`flex-1 ${darkMode ? "bg-darkmode" : "bg-white"}`}>
      <ScrollView>
        <View className="mb-6">
          {/* Old Email */}
          <View className="mb-4">
            <Text
              className={`mb-2 text-base font-smedium ${darkMode ? "text-white" : "text-black"}`}
            >
              Old Email
            </Text>
            <TextInput
              placeholder="Enter your old email"
              placeholderTextColor={darkMode ? "gray" : "black"}
              className={`p-4 text-base rounded-lg font-smedium ${darkMode ? "bg-darkmode-lightgray text-white" : "bg-white text-black"}`}
              value={oldEmail}
              onChangeText={setOldEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
          </View>

          {/* Password */}
          <View className="mb-4">
            <Text
              className={`mb-2 text-base font-smedium ${darkMode ? "text-white" : "text-black"}`}
            >
              Password
            </Text>
            <TextInput
              placeholder="Enter your password"
              placeholderTextColor={darkMode ? "gray" : "black"}
              className={`p-4 text-base rounded-lg font-smedium ${darkMode ? "bg-darkmode-lightgray text-white" : "bg-white text-black"}`}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>

          {/* New Email */}
          <View>
            <Text
              className={`mb-2 text-base font-smedium ${darkMode ? "text-white" : "text-black"}`}
            >
              New Email
            </Text>
            <TextInput
              placeholder="Enter your new email"
              placeholderTextColor={darkMode ? "gray" : "black"}
              className={`p-4 text-base rounded-lg font-smedium ${darkMode ? "bg-darkmode-lightgray text-white" : "bg-white text-black"}`}
              value={newEmail}
              onChangeText={setNewEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
          </View>
          <View className="items-center mt-6">
            <TouchableOpacity
              className="items-center w-full p-4 mb-4 rounded-lg bg-primary"
              onPress={handleUpdateEmail}
            >
              <Text
                className={`font-sbold ${darkMode ? "text-white" : "text-black"}`}
              >
                Update Email
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default EmailUpdate;
