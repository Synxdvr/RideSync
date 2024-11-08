import { useEffect, useContext } from "react";
import { Appearance } from "react-native";
import { DarkModeContext } from "./Darkmode";

const useColorScheme = () => {
  const { darkMode, toggleDarkMode } = useContext(DarkModeContext);

  useEffect(() => {
    const colorScheme = Appearance.getColorScheme();
    if (colorScheme === "dark" && !darkMode) {
      toggleDarkMode();
    } else if (colorScheme === "light" && darkMode) {
      toggleDarkMode();
    }

    const subscription = Appearance.addChangeListener(({ colorScheme }) => {
      if (colorScheme === "dark" && !darkMode) {
        toggleDarkMode();
      } else if (colorScheme === "light" && darkMode) {
        toggleDarkMode();
      }
    });

    return () => subscription.remove();
  }, [darkMode, toggleDarkMode]);
};

export default useColorScheme;
