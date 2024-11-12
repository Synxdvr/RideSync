import { Text, View } from "react-native";
import React, { useState, useEffect } from "react";
import { Stack } from "expo-router";
import { useNavigation } from "@react-navigation/native";
import { auth } from "../../lib/firebase"; // Correctly import the auth instance

const AuthLayout = () => {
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
