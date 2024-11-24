import {
  Text,
  View,
  Platform,
  KeyboardAvoidingView,
  ScrollView,
  TextInput,
  TouchableOpacity,
} from "react-native";
import { useEffect, useState } from "react";
import { router } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import auth from "@react-native-firebase/auth";
import firestore from "@react-native-firebase/firestore";
import PhilippinesPhoneInput from "./PhilippinesPhoneInput";

const signup = () => {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");
  const [signupError, setSignupError] = useState("");
  const [phoneNumberError, setPhoneNumberError] = useState("");
  const [formattedPhoneNumber, setFormattedPhoneNumber] = useState("");

  const handleSignUp = async () => {
    setError("");
    setEmailError("");
    setPasswordError("");
    setConfirmPasswordError("");
    setSignupError("");
    setPhoneNumberError("");

    let hasError = false;

    // Validate First Name
    if (!firstName) {
      setError("First Name is required.");
      hasError = true;
    }

    // Validate Last Name
    if (!lastName) {
      setError("Last Name is required.");
      hasError = true;
    }

    // Validate Email
    if (!email) {
      setEmailError("Email is required.");
      hasError = true;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      setEmailError("Invalid email format.");
      hasError = true;
    }

    // Validate Password
    const validatePassword = (password) => {
      const passwordRegex =
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
      return passwordRegex.test(password);
    };

    if (!password) {
      setPasswordError("Password is required.");
      hasError = true;
    } else if (!validatePassword(password)) {
      setPasswordError(
        "Password must be at least 8 characters long, with one uppercase, one lowercase, one digit, and one special character."
      );
      hasError = true;
    }

    // Validate Phone Number
    if (!phoneNumber) {
      setPhoneNumberError(
        "Phone number is required or incorrect phone number."
      );
      hasError = true;
    }

    // Validate Confirm Password
    if (password !== confirmPassword) {
      setConfirmPasswordError("Passwords do not match.");
      hasError = true;
    }

    if (hasError) {
      return;
    }

    try {
      console.log("Checking if phone number already exists...");
      const existingUser = await firestore()
        .collection("users")
        .where("phoneNumber", "==", formattedPhoneNumber)
        .get();

      if (!existingUser.empty) {
        console.log("Phone number already exists.");
        setPhoneNumberError("This phone number is already in use.");
        return;
      }
      console.log("Creating user...");
      const userCredential = await auth().createUserWithEmailAndPassword(
        email,
        password
      );
      const user = userCredential.user;
      console.log("User created:", user.uid);

      console.log("Adding user to Firestore...");
      await firestore().collection("users").doc(user.uid).set({
        firstName: firstName,
        lastName: lastName,
        email: email,
        phoneNumber: formattedPhoneNumber,
        createdAt: firestore.FieldValue.serverTimestamp(),
      });
      console.log("User added to Firestore!");

      router.push("/login");
    } catch (error) {
      console.error("Error during sign-up:", error);
      if (error.code === "auth/email-already-in-use") {
        setEmailError("Email is already in use.");
      } else if (error.code === "auth/invalid-email") {
        setEmailError("Invalid email address.");
      } else if (error.code === "auth/weak-password") {
        setPasswordError("Password is too weak.");
      } else {
        setSignupError("An error occurred. Please try again.");
      }
    }
  };

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="always"
      >
        <View className="items-center justify-center flex-1">
          <View className="items-center justify-center flex-1">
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
            {error && <Text className="text-xs text-red-500">{error}</Text>}
            <TextInput
              className="w-full h-[50px] border border-secondary rounded-lg px-4 py-2 my-2 text-base font-smedium"
              placeholder="Last Name"
              value={lastName}
              onChangeText={setLastName}
            />
            {error && <Text className="text-xs text-red-500">{error}</Text>}
            <TextInput
              className="w-full h-[50px] border border-secondary rounded-lg px-4 py-2 my-2 text-base font-smedium"
              placeholder="Email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
            />
            {error && <Text className="text-xs text-red-500">{error}</Text>}
            {emailError && (
              <Text className="text-xs text-red-500">{emailError}</Text>
            )}
            <PhilippinesPhoneInput onPhoneChange={setPhoneNumber} />
            {error && <Text className="text-xs text-red-500">{error}</Text>}
            {phoneNumberError && (
              <Text className="text-xs text-red-500">{phoneNumberError}</Text>
            )}
            <View className="relative w-full">
              <TextInput
                className="w-full h-[50px] border border-secondary rounded-lg px-4 py-2 my-2 text-base font-smedium"
                placeholder="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                className="absolute p-3 -translate-y-2 right-3 top-1/4"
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
            {error && <Text className="text-xs text-red-500">{error}</Text>}
            {passwordError && (
              <Text className="text-xs text-red-500">{passwordError}</Text>
            )}
            <View className="relative w-full">
              <TextInput
                className="w-full h-[50px] border border-secondary rounded-lg px-4 py-2 my-2 text-base font-smedium"
                placeholder="Confirm Password"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showConfirmPassword}
              />
              {error && <Text className="text-xs text-red-500">{error}</Text>}
              <TouchableOpacity
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute p-3 -translate-y-2 right-3 top-1/4"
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
              <Text className="text-xs text-red-500">
                {confirmPasswordError}
              </Text>
            )}
          </View>
          <View className="items-center justify-center flex-1">
            <TouchableOpacity
              className="bg-primary items-center rounded-full py-[15] px-[150]"
              onPress={handleSignUp}
            >
              <Text className="text-base text-white font-smedium">Sign Up</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default signup;
