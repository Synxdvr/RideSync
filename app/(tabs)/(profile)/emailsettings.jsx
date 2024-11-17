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

  const handleVerifyAndUpdateEmail = async () => {
    if (!newEmail || !password) {
      Alert.alert("Error", "Please fill in all fields.");
      return;
    }

    try {
      // Re-authenticate the user
      const user = auth().currentUser;
      const credential = auth.EmailAuthProvider.credential(
        user.email,
        password
      );
      await user.reauthenticateWithCredential(credential);

      // Send a verification email to the new email address
      await user.verifyBeforeUpdateEmail(newEmail); // No actionCodeSettings needed
      setVerificationSent(true);

      Alert.alert(
        "Verification Email Sent",
        `A verification email has been sent to ${newEmail}. Please verify to update your email address.`
      );

      // Update Firestore after email verification
      const userRef = firestore().collection("users").doc(user.uid);
      await userRef.update({
        email: newEmail,
        createdAt: firestore.FieldValue.serverTimestamp(), // Update createdAt
      });

      Alert.alert("Success", "Firestore updated successfully.");
    } catch (error) {
      console.error("Error updating email:", error);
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
              onPress={handleVerifyAndUpdateEmail}
              keyboardShouldPersistTaps="always"
            >
              <Text
                className={`font-sbold ${darkMode ? "text-white" : "text-black"}`}
              >
                Verify and Update Email
              </Text>
            </TouchableOpacity>
            {verificationSent && (
              <Text className="text-center text-green-500">
                Verification email sent. Please check your inbox.
              </Text>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default EmailSettings;
