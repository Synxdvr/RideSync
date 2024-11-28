import { Stack } from "expo-router";
import { useContext } from "react";
import { DarkModeContext } from "../../../context/Darkmode";

const EventsLayout = () => {
  const { darkMode } = useContext(DarkModeContext);

  return (
    <Stack>
      <Stack.Screen name="events" options={{ headerShown: false }} />
      <Stack.Screen
        name="eventDetails"
        options={{
          headerTransparent: true,
          headerTitle: "",
          headerTintColor: darkMode ? "white" : "black",
        }}
      />
    </Stack>
  );
};

export default EventsLayout;
