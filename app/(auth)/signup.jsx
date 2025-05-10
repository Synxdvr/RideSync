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
import TAndC from "../../components/TAndC";
import PrivacyPolicy from "../../components/PrivacyPolicy";
import PhilippinesPhoneInput from "./PhilippinesPhoneInput";
import { Picker } from "@react-native-picker/picker";
import { CheckBox } from "react-native-elements";
import { Alert } from "react-native";

const signup = () => {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formattedPhoneNumber, setFormattedPhoneNumber] = useState("");
  const [termsModalVisible, setTermsModalVisible] = useState(false);
  const [privacyModalVisible, setPrivacyModalVisible] = useState(false);
  const [isChecked, setIsChecked] = useState(false);

  // Error States
  const [firstNameError, setFirstNameError] = useState("");
  const [lastNameError, setLastNameError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");
  const [phoneNumberError, setPhoneNumberError] = useState("");
  const [signupError, setSignupError] = useState("");
  const [transportMode, setTransportMode] = useState("");
  const [transportModeError, setTransportModeError] = useState("");

  const handleSignUp = async () => {
    // Reset all errors
    setFirstNameError("");
    setLastNameError("");
    setEmailError("");
    setPasswordError("");
    setConfirmPasswordError("");
    setPhoneNumberError("");
    setSignupError("");
    setTransportModeError("");

    let hasError = false;

    // Validate First Name
    const namePattern = /^[A-Za-z\s]+$/; // Only letters and spaces allowed
    if (!firstName) {
      setFirstNameError("First Name is required.");
      hasError = true;
    } else if (!namePattern.test(firstName)) {
      setFirstNameError(
        "First Name cannot contain numbers or special characters."
      );
      hasError = true;
    } else if (firstName.length > 50) {
      setFirstNameError("First Name cannot exceed 50 characters.");
      hasError = true;
    }

    // Validate Last Name
    if (!lastName) {
      setLastNameError("Last Name is required.");
      hasError = true;
    } else if (!namePattern.test(lastName)) {
      setLastNameError(
        "Last Name cannot contain numbers or special characters."
      );
      hasError = true;
    } else if (lastName.length > 50) {
      setLastNameError("Last Name cannot exceed 50 characters.");
      hasError = true;
    }

    // Validate Email
    if (!email) {
      setEmailError("Email is required.");
      hasError = true;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      setEmailError("Invalid email format.");
      hasError = true;
    } else if (email.length > 100) {
      setEmailError("Email cannot exceed 100 characters.");
      hasError = true;
    }

    // Validate Phone Number
    const phoneNumberPattern = /^\+63[89]\d{9}$/; // Philippines phone number format
    if (!formattedPhoneNumber) {
      setPhoneNumberError("Phone number is required.");
      hasError = true;
    } else if (!phoneNumberPattern.test(formattedPhoneNumber)) {
      setPhoneNumberError(
        "Phone number should start with +638 or +639 and be 13 digits long including the country code."
      );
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

    // Validate Confirm Password
    if (password !== confirmPassword) {
      setConfirmPasswordError("Passwords do not match.");
      hasError = true;
    }

    // Validate Transport Mode
    if (!transportMode) {
      setTransportModeError("Please select a vehicle you primarily use.");
      hasError = true;
    }

    // Validate Terms and Conditions
    if (!isChecked) {
      setSignupError(
        "You must agree to the Terms of Service and Privacy Policy."
      );
      hasError = true;
    }

    if (hasError) return; // Stop if there are validation errors

    try {
      console.log("Checking if phone number already exists...");
      const existingUser = await firestore()
        .collection("users")
        .where("phoneNumber", "==", formattedPhoneNumber)
        .get();

      if (!existingUser.empty) {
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
        vehicleType: transportMode, // Save the preferred vehicle type
      });

      console.log("Sending email verification...");
      await user.sendEmailVerification();
      Alert.alert(
        "Verification Email Sent",
        `A verification email has been sent to ${user.email}.`
      );
      console.log("Email verification sent!");

      console.log("User added to Firestore!");
      router.push("/emailverification");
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

  const isFormValid = () => {
    return (
      firstName &&
      lastName &&
      email &&
      password &&
      confirmPassword &&
      formattedPhoneNumber &&
      transportMode &&
      isChecked &&
      !firstNameError &&
      !lastNameError &&
      !emailError &&
      !passwordError &&
      !confirmPasswordError &&
      !phoneNumberError &&
      !transportModeError &&
      !signupError
    );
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
              onChangeText={(text) => {
                setFirstName(text);
                const namePattern = /^[A-Za-z\s]+$/;
                if (!text) {
                  setFirstNameError("First Name is required.");
                } else if (!namePattern.test(text)) {
                  setFirstNameError(
                    "First Name cannot contain numbers or special characters."
                  );
                } else if (text.length > 50) {
                  setFirstNameError("First Name cannot exceed 50 characters.");
                } else {
                  setFirstNameError(""); // Clear error if valid
                }
              }}
              maxLength={50}
            />
            {firstNameError && (
              <Text className="text-xs text-red-500">{firstNameError}</Text>
            )}
            <TextInput
              className="w-full h-[50px] border border-secondary rounded-lg px-4 py-2 my-2 text-base font-smedium"
              placeholder="Last Name"
              value={lastName}
              onChangeText={(text) => {
                setLastName(text);
                const namePattern = /^[A-Za-z\s]+$/;
                if (!text) {
                  setLastNameError("Last Name is required.");
                } else if (!namePattern.test(text)) {
                  setLastNameError(
                    "Last Name cannot contain numbers or special characters."
                  );
                } else if (text.length > 50) {
                  setLastNameError("Last Name cannot exceed 50 characters.");
                } else {
                  setLastNameError(""); // Clear error if valid
                }
              }}
              maxLength={50}
            />
            {lastNameError && (
              <Text className="text-xs text-red-500">{lastNameError}</Text>
            )}
            <TextInput
              className="w-full h-[50px] border border-secondary rounded-lg px-4 py-2 my-2 text-base font-smedium"
              placeholder="Email"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (!text) {
                  setEmailError("Email is required.");
                } else if (!/\S+@\S+\.\S+/.test(text)) {
                  setEmailError("Invalid email format.");
                } else if (text.length > 100) {
                  setEmailError("Email cannot exceed 100 characters.");
                } else {
                  setEmailError(""); // Clear error if valid
                }
              }}
              keyboardType="email-address"
              maxLength={100}
            />
            {emailError && (
              <Text className="text-xs text-red-500">{emailError}</Text>
            )}
            <PhilippinesPhoneInput
              onPhoneChange={(phone) => {
                setFormattedPhoneNumber(phone);
                const phoneNumberPattern = /^\+63[89]\d{9}$/;
                if (!phone) {
                  setPhoneNumberError("Phone number is required.");
                } else if (!phoneNumberPattern.test(phone)) {
                  setPhoneNumberError(
                    "Invalid phone number. Use 10 digits starting with 8 or 9."
                  );
                } else {
                  setPhoneNumberError(""); // Clear error if valid
                }
              }}
            />
            {phoneNumberError && (
              <Text className="text-xs text-red-500">{phoneNumberError}</Text>
            )}
            <View
              style={{
                width: "100%",
                height: 50,
                borderWidth: 1,
                borderColor: "black",
                borderRadius: 8,
                overflow: "hidden", // Ensures nothing spills outside the border
                justifyContent: "center", // Vertically centers the picker
                marginVertical: 8, // Add margin for equal gaps
              }}
            >
              <Picker
                selectedValue={transportMode}
                onValueChange={(itemValue) => {
                  setTransportMode(itemValue);
                  if (itemValue) setTransportModeError(""); // Clear error if input is valid
                }}
                style={{
                  width: "100%",
                  height: "100%", // Ensures the Picker fills the container
                  color: transportMode ? "black" : "gray", // Change color based on selection
                }}
                dropdownIconColor="#000000" // Change this to match your theme if needed
              >
                {!transportMode && (
                  <Picker.Item
                    label="Please select a vehicle you primarily use"
                    value=""
                    style={{ color: "gray" }} // Make the placeholder grey
                  />
                )}
                <Picker.Item label="Car" value="Car" />
                <Picker.Item label="Motorcycle" value="Motorcycle" />
                <Picker.Item label="Bicycle" value="Bicycle" />
              </Picker>
            </View>
            {transportModeError && (
              <Text className="text-xs text-red-500">{transportModeError}</Text>
            )}
            <View className="relative w-full">
              <TextInput
                className="w-full h-[50px] border border-secondary rounded-lg px-4 py-2 my-2 text-base font-smedium"
                placeholder="Password"
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  const passwordRegex =
                    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
                  if (!text) {
                    setPasswordError("Password is required.");
                  } else if (!passwordRegex.test(text)) {
                    setPasswordError(
                      "Password must be at least 8 characters long, with one uppercase, one lowercase, one digit, and one special character."
                    );
                  } else {
                    setPasswordError(""); // Clear error if valid
                  }
                }}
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
            {passwordError && (
              <Text className="text-xs text-red-500">{passwordError}</Text>
            )}
            <View className="relative w-full">
              <TextInput
                className="w-full h-[50px] border border-secondary rounded-lg px-4 py-2 my-2 text-base font-smedium"
                placeholder="Confirm Password"
                value={confirmPassword}
                onChangeText={(text) => {
                  setConfirmPassword(text);
                  if (text !== password) {
                    setConfirmPasswordError("Passwords do not match.");
                  } else {
                    setConfirmPasswordError(""); // Clear error if valid
                  }
                }}
                secureTextEntry={!showConfirmPassword}
              />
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
            {signupError && (
              <Text className="text-xs text-red-500">{signupError}</Text>
            )}
            <View className="flex-row items-center mt-4">
              <CheckBox
                checked={isChecked}
                onPress={() => setIsChecked(!isChecked)}
              />
              <Text className="text-xs text-gray-500">
                I agree to the{" "}
                <Text
                  className="text-primary underline"
                  onPress={() => setTermsModalVisible(true)}
                >
                  Terms of Service
                </Text>{" "}
                and{" "}
                <Text
                  className="text-primary underline"
                  onPress={() => setPrivacyModalVisible(true)}
                >
                  Privacy Policy
                </Text>
                .
              </Text>
            </View>
          </View>

          <View className="items-center justify-center flex-1">
            <TouchableOpacity
              className={`items-center rounded-full py-[15] px-[150] ${
                isFormValid() ? "bg-primary" : "bg-gray-400"
              }`}
              onPress={handleSignUp}
              disabled={!isFormValid()}
            >
              <Text className="text-base text-white font-smedium">Sign Up</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      <TAndC
        visible={termsModalVisible}
        onCancel={() => setTermsModalVisible(false)}
      />
      <PrivacyPolicy
        visible={privacyModalVisible}
        onCancel={() => setPrivacyModalVisible(false)}
      />
    </KeyboardAvoidingView>
  );
};

export default signup;
