import {
  Text,
  View,
  Platform,
  KeyboardAvoidingView,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  Alert,
} from "react-native";
import { useState } from "react";
import { router } from "expo-router";
import images from "../../constants/images";
import Ionicons from "@expo/vector-icons/Ionicons";
import auth from "@react-native-firebase/auth";
import "@react-native-firebase/app";
import { useGlobalContext } from "../../context/GlobalProvider";
import {
  GoogleSignin,
  statusCodes,
} from "@react-native-google-signin/google-signin";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithCredential,
} from "firebase/auth";
import firestore from "@react-native-firebase/firestore";

const login = () => {
  const { setIsLogged } = useGlobalContext();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [verifyError, setVerifyError] = useState("");

  const handleGoogleSignIn = async () => {
    try {
      console.log("Checking Play Services...");
      await GoogleSignin.hasPlayServices({
        showPlayServicesUpdateDialog: true,
      });

      console.log("Signing in with Google...");
      const userInfo = await GoogleSignin.signIn();
      const { idToken } = userInfo.data;
      if (!idToken) {
        throw new Error("Google Sign-In failed: No ID Token returned.");
      }

      console.log("ID Token:", idToken);

      console.log("Creating Firebase credential...");
      const googleCredential = auth.GoogleAuthProvider.credential(idToken);

      console.log("Signing in with Firebase...");
      const userCredential =
        await auth().signInWithCredential(googleCredential);
      const user = userCredential.user; // Accessing the user correctly here

      console.log("Google Sign-In Successful:", user);

      // Check if user already exists in Firestore
      const userDocRef = firestore().collection("users").doc(user.uid);
      const userDoc = await userDocRef.get();

      if (!userDoc.exists) {
        console.log("User is new. Preparing Firestore document...");

        // Prepare the payload
        const userData = {
          firstName: user.displayName || "",
          lastName: "",
          email: user.email || "",
          phoneNumber: user.phoneNumber || "",
          profileImage: user.photoURL || "",
          createdAt: firestore.FieldValue.serverTimestamp(),
        };

        // Log the payload being sent
        console.log("Firestore Document Payload:", userData);

        // Save to Firestore
        await userDocRef.set(userData);

        console.log("Firestore document created successfully.");
      } else {
        console.log("User already exists in Firestore.");
      }

      // Handle successful login
      setIsLogged(true);
      router.replace("/home");
    } catch (error) {
      console.error("Google Sign-In Error:", error);
      if (error.code === statusCodes.SIGN_IN_CANCELLED) {
        Alert.alert("Sign-In Cancelled", "User cancelled the sign-in process.");
      } else if (error.code === statusCodes.IN_PROGRESS) {
        Alert.alert("Sign-In In Progress", "Sign-in is already in progress.");
      } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        Alert.alert(
          "Play Services Not Available",
          "Google Play Services are not available."
        );
      } else {
        Alert.alert("Sign-In Error", error.message);
      }
    }
  };

  const handleLogin = async () => {
    setEmailError("");
    setPasswordError("");
    setVerifyError("");

    if (!email || !password) {
      if (!email) setEmailError("Email is required");
      if (!password) setPasswordError("Password is required");
      return;
    }

    try {
      // Attempt sign in with email and password
      const userCredential = await auth().signInWithEmailAndPassword(
        email,
        password
      );
      const user = userCredential.user;
      //Check if Email is verified
      await user.reload(); // Refresh user to get updated verification status
      if (!user.emailVerified) {
        setVerifyError(
          "Email not verified. Redirecting to email verification..."
        );
        router.replace("/emailverification");
        return;
      }
      //login successful
      console.log("Login successful");
      setIsLogged(true);

      router.replace("/home");
    } catch (error) {
      if (error.code === "auth/invalid-email") {
        setEmailError("Invalid email address");
      } else if (error.code === "auth/user-not-found") {
        setEmailError("Invalid email address");
      } else if (error.code === "auth/wrong-password") {
        setPasswordError("Incorrect password");
      } else if (error.code === "auth/invalid-credential") {
        setPasswordError("Incorrect password");
      } else if (error.code === "auth/too-many-requests") {
        setPasswordError("Too many failed attempts, please try again later");
      } else {
        console.log("Login error:", error.message);
        setPasswordError("Login failed. Please try again.");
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
            <Text className="mb-2 text-2xl font-sbold text-primary">Login</Text>
            <TextInput
              className="w-full h-[60px] border border-secondary rounded-xl px-4 my-2 text-base font-sbold"
              placeholder="Email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
            {emailError ? (
              <Text className="text-sm text-red-500">{emailError}</Text>
            ) : null}
            {verifyError ? (
              <Text className="text-sm text-red-500">{verifyError}</Text>
            ) : null}
            <View className="relative w-full">
              <TextInput
                className="w-full h-[60px] border border-secondary rounded-xl px-4 py-2 my-2 text-base font-sbold"
                placeholder="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
              />
              {passwordError ? (
                <Text className="text-sm text-red-500">{passwordError}</Text>
              ) : null}
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/4 p-3 -translate-y-1.5"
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
            <TouchableOpacity onPress={() => router.push("/forgotpassword")}>
              <Text className="text-left font-smedium">
                Forgot your password?
              </Text>
            </TouchableOpacity>
            <View className="flex-row items-center my-5">
              <View className="flex-1 h-[1px] bg-gray-700" />
              <Text className="mx-3 text-base text-border">or</Text>
              <View className="flex-1 h-[1px] bg-gray-700" />
            </View>
            <View className="flex-row items-center justify-center">
              <TouchableOpacity onPress={handleGoogleSignIn}>
                <Image
                  source={images.google}
                  className="w-[40px] h-[40px] mx-[15px] my-[15px]"
                />
              </TouchableOpacity>

              <Image
                source={images.facebook}
                className="w-[40px] h-[40px] mx-[15px] my-[15px]"
              />
            </View>
            <View className="flex-row items-center justify-center mt-5">
              <Text className="text-base text-gray-700 font-sbold">
                Don't have an account?
              </Text>
              <TouchableOpacity onPress={() => router.push("/signup")}>
                <Text className="ml-1 text-base text-primary font-sbold">
                  Sign Up
                </Text>
              </TouchableOpacity>
            </View>
          </View>
          <View className="items-center justify-center flex-1">
            <TouchableOpacity
              className="bg-primary items-center rounded-full py-[15] px-[150]"
              onPress={handleLogin}
            >
              <Text className="text-base text-white font-sbold">Login</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default login;
