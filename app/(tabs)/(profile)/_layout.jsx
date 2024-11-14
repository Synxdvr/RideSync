import { Stack } from "expo-router";
import { useContext } from "react";
import { DarkModeContext } from "../../../context/Darkmode";

const ProfileLayout = () => {
  const { darkMode } = useContext(DarkModeContext);
  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: darkMode ? "black" : "white",
        },
        headerTintColor: darkMode ? "white" : "black",
        headerTitleStyle: {
          color: darkMode ? "lightblue" : "black",
          fontFamily: "Satoshi-Bold",
          fontSize: 24,
        },
      }}
    >
      <Stack.Screen name="profile" options={{ headerShown: false }} initial />
      <Stack.Screen
        name="editprofile"
        options={{ title: "Edit Profile", headerTitleAlign: "center" }}
      />
      <Stack.Screen
        name="emailsettings"
        options={{ title: "Email Settings", headerTitleAlign: "center" }}
      />
      <Stack.Screen
        name="settings"
        options={{ title: "Settings", headerTitleAlign: "center" }}
      />
    </Stack>
  );
};

export default ProfileLayout;
