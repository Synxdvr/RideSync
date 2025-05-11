import React, { useState, useContext, useEffect } from "react";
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
  const [passwordError, setPasswordError] = useState(""); // State for password validation error
  const [emailError, setEmailError] = useState(""); // State for email validation error
  const [verificationSent, setVerificationSent] = useState(false);
  const navigation = useNavigation(); // Navigation
  const [emailDisabled, setEmailDisabled] = useState(false); // Disable email input once verification is sent
  const [isButtonDisabled, setIsButtonDisabled] = useState(true); // State to track button disabled state
  const [passwordAttempts, setPasswordAttempts] = useState(0); // Track password attempts
  const [isPasswordLocked, setIsPasswordLocked] = useState(false); // Lock password field after 3 attempts
  const [lockTimeout, setLockTimeout] = useState(null); // Track timeout for re-enabling the password field
  const [isUpdateButtonDisabled, setIsUpdateButtonDisabled] = useState(true); // Track "Update Email" button state

  const isValidEmail = (email) => /\S+@\S+\.\S+/.test(email);

  const handleInputChange = (field, value) => {
    if (field === "password") {
      setPassword(value);
      setPasswordError(""); // Clear error when user starts typing
    } else if (field === "newEmail") {
      setNewEmail(value);
      setEmailError(""); // Clear error when user starts typing
    }

    // Enable or disable buttons based on input values
    setIsButtonDisabled(!value.trim() || !password.trim() || !newEmail.trim());
  };

  const handleVerifyEmail = async () => {
    if (isPasswordLocked) {
      setPasswordError("Too many attempts. Try again later after 5 minutes.");
      return;
    }

    let hasError = false;

    if (!password.trim()) {
      setPasswordError("This field is required");
      hasError = true;
    }

    if (!newEmail.trim()) {
      setEmailError("This field is required");
      hasError = true;
    } else if (!isValidEmail(newEmail)) {
      setEmailError("Please enter a valid email address.");
      hasError = true;
    }

    if (hasError) return;

    try {
      const user = auth().currentUser;

      // Re-authenticate the user
      const credential = auth.EmailAuthProvider.credential(
        user.email,
        password
      );
      await user.reauthenticateWithCredential(credential);

      // Clear any previous errors
      setPasswordError("");
      setEmailError("");
      setPasswordAttempts(0); // Reset attempts on success

      // Proceed with email verification
      await user.verifyBeforeUpdateEmail(newEmail);
      setVerificationSent(true);

      // Enable the "Update Email" button
      setIsUpdateButtonDisabled(false);

      Alert.alert(
        "Verification Email Sent",
        `A verification email has been sent to ${newEmail}. Please verify it to proceed.`
      );
    } catch (error) {
      console.error("Error re-authenticating user:", error);

      if (error.code === "auth/too-many-requests") {
        setPasswordError("Too many attempts. Please try again later.");
        setIsPasswordLocked(true);

        // Optionally, set a timeout to re-enable the password field after 15 minutes
        const timeout = setTimeout(
          () => {
            setIsPasswordLocked(false);
            setPasswordError(""); // Clear error message
          },
          15 * 60 * 1000
        ); // 15 minutes in milliseconds

        setLockTimeout(timeout);
      } else if (
        error.code === "auth/wrong-password" ||
        error.code === "auth/invalid-credential"
      ) {
        const attempts = passwordAttempts + 1;
        setPasswordAttempts(attempts);

        if (attempts >= 3) {
          setIsPasswordLocked(true);
          setPasswordError(
            "Too many attempts. Try again later after 5 minutes."
          );

          // Set a timeout to re-enable the password field after 5 minutes
          const timeout = setTimeout(
            () => {
              setIsPasswordLocked(false);
              setPasswordAttempts(0); // Reset attempts
              setPasswordError(""); // Clear error message
            },
            5 * 60 * 1000
          ); // 5 minutes in milliseconds

          setLockTimeout(timeout);
        } else {
          setPasswordError(
            `Incorrect password. You have ${3 - attempts} tries left.`
          );
        }
      } else {
        Alert.alert("Error", error.message);
      }
    }
  };

  // Clear timeout when the component unmounts
  useEffect(() => {
    return () => {
      if (lockTimeout) {
        clearTimeout(lockTimeout);
      }
    };
  }, [lockTimeout]);

  const handleUpdateEmail = async () => {
    try {
      const user = auth().currentUser;

      if (!newEmail.trim()) {
        Alert.alert("Error", "Please enter a new email address.");
        return;
      }

      if (newEmail === user.email) {
        Alert.alert(
          "Error",
          "The new email address must be different from the current email."
        );
        return;
      }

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
          <View className="mb-2">
            <Text
              className={`mb-2 text-base font-sbold ${
                darkMode ? "text-white" : "text-black"
              }`}
            >
              Password:
            </Text>
            <TextInput
              placeholder="Enter your account's current password"
              placeholderTextColor={darkMode ? "gray" : "#A9A9A9"}
              className={`p-4 text-base rounded-lg font-smedium ${
                darkMode
                  ? "bg-darkmode-lightgray text-white"
                  : "bg-gray-100 text-black"
              }`}
              value={password}
              onChangeText={(text) => handleInputChange("password", text)}
              secureTextEntry
              editable={!isPasswordLocked} // Disable field if locked
            />
            <View style={{ minHeight: 20 }}>
              {passwordError ? (
                <Text className="mt-1 text-sm text-red-500">
                  {passwordError}
                </Text>
              ) : null}
            </View>
          </View>

          {/* New Email */}
          <View className="mb-1">
            <Text
              className={`mb-2 text-base font-sbold ${
                darkMode ? "text-white" : "text-black"
              }`}
            >
              New Email:
            </Text>
            <TextInput
              placeholder="Enter your desired new email"
              placeholderTextColor={darkMode ? "gray" : "#A9A9A9"}
              className={`p-4 text-base rounded-lg font-smedium ${
                darkMode
                  ? "bg-darkmode-lightgray text-white"
                  : "bg-gray-100 text-black"
              }`}
              value={newEmail}
              onChangeText={(text) => handleInputChange("newEmail", text)}
              autoCapitalize="none"
              keyboardType="email-address"
            />
            <View style={{ minHeight: 20 }}>
              {emailError ? (
                <Text className="mt-1 text-sm text-red-500">{emailError}</Text>
              ) : null}
            </View>
          </View>

          <View className="items-center mt-10">
            <TouchableOpacity
              className={`items-center w-full p-4 mb-4 rounded-lg ${
                isButtonDisabled ? "bg-gray-400" : "bg-primary"
              }`}
              onPress={handleVerifyEmail}
              disabled={isButtonDisabled}
              keyboardShouldPersistTaps="always"
            >
              <Text className="font-sbold text-white">Verify Email</Text>
            </TouchableOpacity>
            {verificationSent && (
              <Text className="text-center text-green-500">
                Verification email sent. Please check your inbox. Press "Update
                Email" after verification.
              </Text>
            )}
            <TouchableOpacity
              className={`items-center w-full p-4 mb-4 rounded-lg ${
                isUpdateButtonDisabled ? "bg-gray-400" : "bg-primary"
              }`}
              onPress={handleUpdateEmail}
              disabled={isUpdateButtonDisabled} // Disable button until conditions are met
              keyboardShouldPersistTaps="always"
            >
              <Text className="font-sbold text-white">Update Email</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default EmailSettings;
