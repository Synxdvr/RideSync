import { Text, View } from "react-native";
import React, { useState, useEffect } from "react";
import { Stack } from "expo-router";
import dynamicLinks from "@react-native-firebase/dynamic-links";
import { useNavigation } from "@react-navigation/native";
import { auth } from "../../lib/firebase"; // Correctly import the auth instance

const AuthLayout = () => {
  const navigation = useNavigation();

  useEffect(() => {
    const handleDynamicLink = async (link) => {
      if (link?.url) {
        const url = new URL(link.url);
        const oobCode = url.searchParams.get("oobCode"); // Extract oobCode
        const mode = url.searchParams.get("mode"); // Should be 'resetPassword'

        if (mode === "resetPassword" && oobCode) {
          navigation.navigate("forgotpassword3", { oobCode });
        }
      }
    };

    // Listen for dynamic links when app is in the background or closed
    const unsubscribe = dynamicLinks().onLink(handleDynamicLink);

    // Handle dynamic link if app was opened via link
    dynamicLinks().getInitialLink().then(handleDynamicLink);

    return () => unsubscribe(); // Clean up listener
  }, [navigation]);
  return (
    <Stack>
      <Stack.Screen name="getstarted" options={{ headerShown: false }} />
      <Stack.Screen name="signup" options={{ headerShown: false }} />
      <Stack.Screen name="emailverification" options={{ headerShown: false }} />
      <Stack.Screen name="login" options={{ headerShown: false }} />
      <Stack.Screen name="forgotpassword" options={{ headerShown: false }} />
      <Stack.Screen name="forgotpassword2" options={{ headerShown: false }} />
      <Stack.Screen name="forgotpassword3" options={{ headerShown: false }} />
    </Stack>
  );
};

export default AuthLayout;
