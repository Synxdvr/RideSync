import { Stack } from "expo-router";

const MapsLayout = () => {
  return (
    <Stack>
      <Stack.Screen name="maps" options={{ headerShown: false }} initial />
      <Stack.Screen name="chats" options={{ headerShown: false }} />
      <Stack.Screen name="notif" options={{ headerShown: false }} />
    </Stack>
  );
};

export default MapsLayout;
