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
import auth from "@react-native-firebase/auth"; // Firebase Auth import
import firestore from "@react-native-firebase/firestore"; // Firestore import
import { useNavigation } from "@react-navigation/native"; // Navigation import
import { DarkModeContext } from "../../../context/Darkmode";

const EmailSettings = () => {
  const { darkMode } = useContext(DarkModeContext);
  const [newEmail, setNewEmail] = useState("");
  const [password, setPassword] = useState(""); // Password state for re-authentication
  const [verificationSent, setVerificationSent] = useState(false);
  const navigation = useNavigation(); // Navigation
  const [emailDisabled, setEmailDisabled] = useState(false); // Disable email input once verification is sent

  const isValidEmail = (email) => /\S+@\S+\.\S+/.test(email);

  const handleVerifyEmail = async () => {
    if (!newEmail || !password) {
      Alert.alert("Error", "Please fill in all fields.");
      return;
    }

    if (!isValidEmail(newEmail)) {
      Alert.alert("Error", "Please enter a valid email address.");
      return;
    }

    try {
      const user = auth().currentUser;

      // Re-authenticate the user
      const credential = auth.EmailAuthProvider.credential(
        user.email,
        password
      );
      await user.reauthenticateWithCredential(credential);

      // Send a verification email to the new email address
      await user.verifyBeforeUpdateEmail(newEmail);
      setVerificationSent(true);

      Alert.alert(
        "Verification Email Sent",
        `A verification email has been sent to ${newEmail}. Please verify it to proceed.`
      );
    } catch (error) {
      console.error("Error sending verification email:", error);
      Alert.alert("Error", error.message);
    }
  };

  const handleUpdateEmail = async () => {
    try {
      const user = auth().currentUser;

      // Update Firestore with the current email (not newEmail)
      const userRef = firestore().collection("users").doc(user.uid);
      await userRef.update({
        email: user.email, // Use the current user's email
        updatedAt: firestore.FieldValue.serverTimestamp(), // Track the update timestamp
      });

      Alert.alert("Success", "Email successfully updated in Firestore.");
      navigation.goBack();
    } catch (error) {
      console.error("Error updating email in Firestore:", error);
      Alert.alert("Error", error.message);
    }
  };

  return (
    <SafeAreaView className={`flex-1 ${darkMode ? "bg-darkmode" : "bg-white"}`}>
      <ScrollView className="p-3">
        <View>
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
              onPress={handleVerifyEmail}
              keyboardShouldPersistTaps="always"
            >
              <Text
                className={`font-sbold ${darkMode ? "text-white" : "text-black"}`}
              >
                Verify Email
              </Text>
            </TouchableOpacity>
            {verificationSent && (
              <Text className="text-center text-green-500">
                Verification email sent. Please check your inbox. Press "Update
                Email" after verification.
              </Text>
            )}

            <TouchableOpacity
              className="items-center w-full p-4 mb-4 rounded-lg bg-primary"
              onPress={handleUpdateEmail}
              keyboardShouldPersistTaps="always"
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

export default EmailSettings;
