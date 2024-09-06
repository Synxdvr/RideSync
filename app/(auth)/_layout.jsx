import { Text, View } from "react-native";
import { Stack } from "expo-router";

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
