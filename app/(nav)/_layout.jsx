import { Stack } from "expo-router";
import React from "react";

const NavLayout = () => {
  return (
    <Stack>
      <Stack.Screen name="route" options={{ headerShown: false }} />
    </Stack>
  );
};

export default NavLayout;
