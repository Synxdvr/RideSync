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
  const [countdown, setCountdown] = useState(300); // 5 minutes countdown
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

  useEffect(() => {
    let timer;
    if (countdown > 0) {
      timer = setInterval(() => {
        setCountdown((prevCountdown) => prevCountdown - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [countdown]);

  const sendVerificationEmail = async (retryCount = 0) => {
    try {
      const user = auth().currentUser;
      await user.sendEmailVerification();
      setVerificationSent(true);
      setCountdown(300); // Reset countdown to 5 minutes
      Alert.alert(
        "Verification Email Sent",
        `A verification email has been sent to ${user.email}.`
      );
      console.log("Verification email sent to:", user.email);
    } catch (error) {
      console.error("Error sending verification email:", error.message);
      if (error.code === "auth/too-many-requests") {
        if (retryCount < 3) {
          console.log(`Retrying... Attempt ${retryCount + 1}`);
          setTimeout(() => sendVerificationEmail(retryCount + 1), 30000); // Retry after 30 seconds
        } else {
          Alert.alert(
            "Error",
            "We have blocked all requests from this device due to unusual activity. Try again later."
          );
        }
      } else {
        Alert.alert(
          "Error",
          "Failed to send verification email. Please try again."
        );
      }
    }
  };

  const checkVerificationStatus = async (showAlert = false) => {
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
        if (showAlert) {
          setVerifyError("Email not verified yet");
          Alert.alert(
            "Pending Verification",
            "Your email is not verified yet. Please check your inbox."
          );
        }
      }
    } catch (error) {
      console.error("Error checking verification status:", error.message);
      setVerifyError("Error checking verification status");
      if (showAlert) {
        Alert.alert(
          "Error",
          "Failed to check verification status. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const interval = setInterval(() => checkVerificationStatus(false), 5000); // Check every 5 seconds without showing alert
    return () => clearInterval(interval);
  }, []);

  const handleCheckVerificationStatus = () => {
    checkVerificationStatus(true); // Show alert if email is not verified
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
          disabled={loading || countdown > 0}
        >
          <Text className="text-lg font-sbold text-white text-center">
            {countdown > 0
              ? `Resend Email (${Math.floor(countdown / 60)}:${countdown % 60})`
              : "Resend Email"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleCheckVerificationStatus}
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
