import { Text, View, Image, Alert, TouchableOpacity } from "react-native";
import { router } from "expo-router";
import images from "../../constants/images";
import {
  GoogleSignin,
  statusCodes,
} from "@react-native-google-signin/google-signin";
import auth from "@react-native-firebase/auth";
import firestore from "@react-native-firebase/firestore";
import { useGlobalContext } from "../../context/GlobalProvider";

const getstarted = () => {
  const { setIsLogged } = useGlobalContext();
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

  return (
    <View className="items-center justify-center flex-1">
      <View className="items-center justify-center flex-1">
        <Text className="text-3xl font-sbold text-primary">RideSync</Text>
      </View>
      <View className="items-center justify-center flex-2">
        <Text className="text-4xl font-sbold">Plan your rides with us</Text>
        <Image className="w-[350px] h-[250]" source={images.intro} />
      </View>
      <View className="items-center justify-center flex-1">
        <TouchableOpacity
          className="bg-primary py-[15] px-[150] rounded-[25px] items-center mb-5"
          onPress={() => router.push("/signup")}
        >
          <Text className="text-base text-white font-sbold">Sign up</Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="bg-white border-primary border py-[13] px-[155] rounded-[25px] items-center"
          onPress={() => router.push("/login")}
        >
          <Text className="text-base font-sbold">Login</Text>
        </TouchableOpacity>
        <View className="flex-row items-center mx-8 my-5">
          <View className="flex-1 h-[1px] bg-gray-700" />
          <Text className="mx-3 text-base text-border">or</Text>
          <View className="flex-1 h-[1px] bg-gray-700" />
        </View>
        <View className="items-center justify-center">
          <TouchableOpacity
            onPress={handleGoogleSignIn}
            className="flex-row items-center px-2 rounded-full"
          >
            <Image source={images.google} className="w-[40px] h-[40px]" />
            <Text className="font-sbold">oogle</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default getstarted;
