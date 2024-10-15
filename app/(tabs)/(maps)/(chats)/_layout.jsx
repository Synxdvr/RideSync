import { Stack } from "expo-router";

const ChatLayout = () => {
  return (
    <Stack>
      <Stack.Screen name="chatscreen" options={{ title: "Messages" }} />
      <Stack.Screen name="chatpage" options={{ title: "Message" }} />
    </Stack>
  );
};

export default ChatLayout;
