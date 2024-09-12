import { Stack } from "expo-router";
import { TouchableOpacity, Text } from "react-native";

const MapsLayout = () => {
  const clearAllNotifications = () => {
    setNotifications([]);
  };

  return (
    <Stack>
      <Stack.Screen name="maps" options={{ headerShown: false }} initial />
      <Stack.Screen name="(chats)" options={{ headerShown: false }} />
      <Stack.Screen
        name="notif"
        options={{
          headerTitle: "Notification",
          headerTitleAlign: "center",
          headerRight: () => (
            <TouchableOpacity onPress={clearAllNotifications}>
              <Text className="text-lg text-blue-500 underline font-sregular">
                Clear All
              </Text>
            </TouchableOpacity>
          ),
        }}
      />
    </Stack>
  );
};

export default MapsLayout;
