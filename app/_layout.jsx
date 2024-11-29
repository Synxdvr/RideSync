import React, { useEffect, useContext, useState } from "react";
import { Stack, SplashScreen } from "expo-router";
import GlobalProvider from "../context/GlobalProvider";
import { DarkModeProvider, DarkModeContext } from "../context/Darkmode";
import { Menu, MenuProvider } from "react-native-popup-menu";
import { useFonts } from "expo-font";
import { StatusBar, Appearance } from "react-native";
import "@react-native-firebase/app";
import "@react-native-firebase/auth";
import { GoogleSignin } from "@react-native-google-signin/google-signin";
import { Provider as PaperProvider } from "react-native-paper";

GoogleSignin.configure({
  webClientId:
    "841794754183-gml1sn4ka5bev741m6dc08jrfeava96o.apps.googleusercontent.com", // Replace with your Web client ID
});

const RootLayout = () => {
  const [fontsLoaded] = useFonts({
    "Satoshi": require("../assets/fonts/Satoshi.otf"),
    "Satoshi-Bold": require("../assets/fonts/Satoshi-Bold.otf"),
    "Satoshi-Medium": require("../assets/fonts/Satoshi-Medium.otf"),
    "Satoshi-Black": require("../assets/fonts/Satoshi-Black.otf"),
  });

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync().catch(console.warn);
    } else {
      SplashScreen.preventAutoHideAsync().catch(console.warn);
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  return (
    <PaperProvider>
      <GlobalProvider>
        <DarkModeProvider>
          <MenuProvider>
            <RootLayoutContent />
          </MenuProvider>
        </DarkModeProvider>
      </GlobalProvider>
    </PaperProvider>
  );
};

const RootLayoutContent = () => {
  const { darkMode, toggleDarkMode } = useContext(DarkModeContext);
  const [systemDarkMode, setSystemDarkMode] = useState(
    Appearance.getColorScheme() === "dark"
  );

  useEffect(() => {
    const subscription = Appearance.addChangeListener(({ colorScheme }) => {
      setSystemDarkMode(colorScheme === "dark");
      if (colorScheme === "dark" && !darkMode) {
        toggleDarkMode();
      } else if (colorScheme !== "dark" && darkMode) {
        toggleDarkMode();
      }
    });

    return () => subscription.remove();
  }, [darkMode, toggleDarkMode]);

  return (
    <>
      <StatusBar barStyle={darkMode ? "light-content" : "dark-content"} />
      <Stack>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="(nav)" options={{ headerShown: false }} />
      </Stack>
    </>
  );
};

export default RootLayout;
