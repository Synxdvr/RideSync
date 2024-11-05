import {
  Text,
  View,
  Platform,
  KeyboardAvoidingView,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
} from "react-native";
import { useEffect, useState } from "react";
import { router } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import auth from "@react-native-firebase/auth";
import firestore from "@react-native-firebase/firestore";

const signup = () => {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");
  const [signupError, setSignupError] = useState("");
  const [isVerificationSent, setVerificationSent] = useState(false);
  const [isVerified, setIsVerified] = useState(false);

  const handleSendVerificationEmail = async () => {
    setError("");
    setEmailError("");
    setPasswordError("");
    setConfirmPasswordError("");
    setSignupError("");

    const validatePassword = (password) => {
      const passwordRegex =
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
      return passwordRegex.test(password);
    };

    // Basic validation for form fields
    if (!firstName || !lastName || !email || !password || !confirmPassword) {
      setError("All fields are required.");
      return;
    }

    if (password !== confirmPassword) {
      setConfirmPasswordError("Passwords do not match.");
      return;
    }

    if (!validatePassword(password)) {
      setPasswordError(
        "Password must be at least 8 characters long, with one uppercase, lowercase, digit, and special character."
      );
      return;
    }

    try {
      const userCredential = await auth().createUserWithEmailAndPassword(
        email,
        password
      );
      const user = userCredential.user;

      await user.sendEmailVerification();
      setVerificationSent(true);
      Alert.alert(
        "Verification Email Sent",
        "Please check your email to verify your account."
      );

      setIsVerified(false); // Reset verification status to false initially
    } catch (error) {
      console.error("Error during verification email process:", error);
      setSignupError("An error occurred. Please try again later.");

      if (error.code === "auth/email-already-in-use") {
        setEmailError("Email is already in use.");
      } else if (error.code === "auth/invalid-email") {
        setEmailError("Invalid email address.");
      } else if (error.code === "auth/weak-password") {
        setPasswordError("Password is too weak.");
      } else if (error.code === "firestore/unavailable") {
        Alert.alert(
          "Network Error",
          "Firestore is currently unavailable. Please check your connection."
        );
      } else {
        Alert.alert("Error", "An error occurred. Please try again.");
      }
    }
  };
  //Resend Verification Email
  const handleResendVerificationEmail = async () => {
    const user = auth().currentUser;
    if (user) {
      try {
        await user.sendEmailVerification();
        Alert.alert("Resent", "Verification email has been resent.");
      } catch (error) {
        Alert.alert("Error", "Could not resend verification email.");
      }
    }
  };
  //Checks if Verified
  const handleCheckVerification = async () => {
    const user = auth().currentUser;
    await user.reload(); // Reload user to get the updated verification status
    if (user.emailVerified) {
      Alert.alert("Verified", "Your email has been verified!");
      setIsVerified(true); // Enable sign-up button after verification
    } else {
      Alert.alert(
        "Not Verified",
        "Please verify your email by clicking the link we sent."
      );
    }
  };
  //Handles SignUp
  const handleSignUp = async () => {
    setError("");
    if (!firstName || !lastName) {
      setError("All fields are required.");
      return;
    }
    if (!isVerified) {
      Alert.alert(
        "Verification Required",
        "Please verify your email before proceeding."
      );
      return;
    }

    try {
      const user = auth().currentUser;
      console.log("User created:", user.uid);
      await firestore().collection("users").doc(user.uid).set({
        firstName: firstName,
        lastName: lastName,
        email: email,
        createdAt: firestore.FieldValue.serverTimestamp(),
      });
      router.push("/login");
    } catch (error) {
      setSignupError("An error occurred. Please try again.");
    }
  };

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-1 justify-center items-center">
          <View className="flex-1 justify-center items-center">
            <Text className="text-3xl font-sbold text-primary">RideSync</Text>
          </View>
          <View className="flex-2 w-[85%]">
            <Text className="text-[25px] font-sbold text-primary mb-2">
              Create an account
            </Text>
            <TextInput
              className="w-full h-[50px] border border-secondary rounded-lg px-4 py-2 my-2 text-base font-smedium"
              placeholder="First Name"
              value={firstName}
              onChangeText={setFirstName}
            />
            {error && <Text className="text-red-500 text-xs">{error}</Text>}
            <TextInput
              className="w-full h-[50px] border border-secondary rounded-lg px-4 py-2 my-2 text-base font-smedium"
              placeholder="Last Name"
              value={lastName}
              onChangeText={setLastName}
            />
            {error && <Text className="text-red-500 text-xs">{error}</Text>}
            <TextInput
              className="w-full h-[50px] border border-secondary rounded-lg px-4 py-2 my-2 text-base font-smedium"
              placeholder="Email"
              value={email}
              editable={isVerified ? false : true}
              onChangeText={setEmail}
              keyboardType="email-address"
            />
            {error && <Text className="text-red-500 text-xs">{error}</Text>}
            {emailError && (
              <Text className="text-red-500 text-xs">{emailError}</Text>
            )}
            <View className="relative w-full">
              <TextInput
                className="w-full h-[50px] border border-secondary rounded-lg px-4 py-2 my-2 text-base font-smedium"
                placeholder="Password"
                value={password}
                editable={isVerified ? false : true}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/4 p-3 -translate-y-2"
              >
                <Text>
                  {showPassword ? (
                    <Ionicons name="eye" size={24} color="black" />
                  ) : (
                    <Ionicons name="eye-off" size={24} color="black" />
                  )}
                </Text>
              </TouchableOpacity>
            </View>
            {error && <Text className="text-red-500 text-xs">{error}</Text>}
            {passwordError && (
              <Text className="text-red-500 text-xs">{passwordError}</Text>
            )}
            <View className="relative w-full">
              <TextInput
                className="w-full h-[50px] border border-secondary rounded-lg px-4 py-2 my-2 text-base font-smedium"
                placeholder="Confirm Password"
                value={confirmPassword}
                editable={isVerified ? false : true}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showConfirmPassword}
              />
              {error && <Text className="text-red-500 text-xs">{error}</Text>}
              <TouchableOpacity
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/4 p-3 -translate-y-2"
              >
                <Text>
                  {showConfirmPassword ? (
                    <Ionicons name="eye" size={24} color="black" />
                  ) : (
                    <Ionicons name="eye-off" size={24} color="black" />
                  )}
                </Text>
              </TouchableOpacity>
            </View>
            {confirmPasswordError && (
              <Text className="text-red-500 text-xs">
                {confirmPasswordError}
              </Text>
            )}
          </View>
          <View className="flex-1 flex-row justify-center items-center space-x-4">
            <TouchableOpacity
              className="bg-primary items-center rounded-full py-3 px-6"
              onPress={handleSendVerificationEmail}
            >
              <Text className="font-smedium text-base text-white">
                Send Verification
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              className={`bg-primary items-center rounded-full py-3 px-6 ${
                isVerified ? "" : "opacity-50"
              }`}
              onPress={handleSignUp}
              disabled={!isVerified} // Disable until email is verified
            >
              <Text className="font-smedium text-base text-white">Sign Up</Text>
            </TouchableOpacity>
          </View>
          {isVerificationSent && (
            <>
              <TouchableOpacity
                onPress={handleResendVerificationEmail}
                className="mt-4"
              >
                <Text className="text-blue-600 underline">Resend Link</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleCheckVerification}
                className="mt-4"
              >
                <Text className="text-blue-600 underline">
                  Already Verified? Proceed
                </Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default signup;
