import { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, Alert } from "react-native";
import AntDesign from "@expo/vector-icons/AntDesign";
import auth from "@react-native-firebase/auth";
import { router } from "expo-router";
import { useGlobalContext } from "../../context/GlobalProvider"; // Import the global context

const emailverification = () => {
  const [email, setEmail] = useState("");
  const [verificationSent, setVerificationSent] = useState(false);
  const [verifyError, setVerifyError] = useState("");
  const [loading, setLoading] = useState(false);
  const { setIsLogged } = useGlobalContext(); // Use global state

  useEffect(() => {
    const user = auth().currentUser;
    if (user) {
      setEmail(user.email);
      sendVerificationEmail();
    } else {
      console.error("No authenticated user found");
      router.replace("/login");
    }
  }, []);

  const sendVerificationEmail = async () => {
    try {
      const user = auth().currentUser;
      await user.sendEmailVerification();
      setVerificationSent(true);
      Alert.alert(
        "Verification Email Sent",
        `A verification email has been sent to ${user.email}.`
      );
      console.log("Verification email sent to:", user.email);
    } catch (error) {
      console.error("Error sending verification email:", error.message);
      Alert.alert(
        "Error",
        "Failed to send verification email. Please try again."
      );
    }
  };

  const checkVerificationStatus = async () => {
    setVerifyError("");
    setLoading(true);

    try {
      const user = auth().currentUser;
      await user.reload();
      if (user.emailVerified) {
        console.log("Email verified. Logging in...");
        setIsLogged(true); // Update the global login state
        Alert.alert(
          "Success",
          "Your email has been verified. Logging you in..."
        );
        router.replace("/home");
      } else {
        setVerifyError("Email not verified yet");
        Alert.alert(
          "Pending Verification",
          "Your email is not verified yet. Please check your inbox."
        );
      }
    } catch (error) {
      console.error("Error checking verification status:", error.message);
      setVerifyError("Error checking verification status");
      Alert.alert(
        "Error",
        "Failed to check verification status. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 my-16 mx-5">
      <View className="flex-1 justify-center">
        <Text className="text-3xl font-sbold my-3">Email Verification</Text>
        <Text className="text-base font-smedium">
          Just one step ahead to RideSync!
        </Text>
        <Text className="text-base font-smedium">
          Verify your email ({email}) to proceed.
        </Text>
      </View>

      {verifyError ? (
        <Text className="text-red-500 text-center mb-3">{verifyError}</Text>
      ) : null}

      <View className="flex-1 flex-row justify-between items-end">
        <TouchableOpacity
          onPress={sendVerificationEmail}
          className="bg-primary justify-center py-4 px-9 rounded-full"
          disabled={loading}
        >
          <Text className="text-lg font-sbold text-white text-center">
            {verificationSent ? "Resend Email" : "Send Email"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={checkVerificationStatus}
          className="bg-primary justify-center p-4 rounded-full"
          disabled={loading}
        >
          <AntDesign name="arrowright" size={30} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default emailverification;
