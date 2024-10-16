import { Stack } from "expo-router";
const ChatLayout = () => {
  return (
    <Stack>
      <Stack.Screen name="chatscreen" options={{ title: "Messages" }} />
      <Stack.Screen
        name="chatpage"
        options={({ route }) => ({
          title: route.params?.userName
            ? `Chat with ${route.params.userName}`
            : "Message",
        })}
      />
    </Stack>
  );
};

export default ChatLayout;
