import { useRouter, useSearchParams } from "expo-router";
import { View, Text } from "react-native";

const ChatPage = () => {
  const { userName } = useSearchParams();

  return (
    <View>
      <Text>Chat with {userName}</Text>
      {/* Add chat UI here */}
    </View>
  );
};

export default ChatPage;
