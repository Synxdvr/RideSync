import { Stack, useRouter } from "expo-router";
import { TouchableOpacity, Text } from "react-native";
import { useContext } from "react";
import { DarkModeContext } from "../../../context/Darkmode";

const MapsLayout = () => {
  const { darkMode } = useContext(DarkModeContext);

  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: darkMode ? "#292E2E" : "white",
        },
        headerTintColor: darkMode ? "white" : "black",
        headerTitleStyle: {
          color: darkMode ? "white" : "black",
        },
      }}
    >
      <Stack.Screen name="maps" options={{ headerShown: false }} initial />
      <Stack.Screen name="(chats)" options={{ headerShown: false }} />
      <Stack.Screen
        name="notif"
        options={{
          headerTitle: "Notification",
          headerTitleAlign: "center",
        }}
      />
      <Stack.Screen name="mapsLiveLocation" options={{ headerShown: false }} />
    </Stack>
  );
};

export default MapsLayout;
