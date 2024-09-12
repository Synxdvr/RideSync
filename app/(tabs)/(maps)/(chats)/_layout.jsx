import { Stack } from "expo-router";

const ChatLayout = () => {
  return (
    <Stack>
      <Stack.Screen name="chatscreen" options={{ title: "Messages" }} />
    </Stack>
  );
};

export default ChatLayout;
