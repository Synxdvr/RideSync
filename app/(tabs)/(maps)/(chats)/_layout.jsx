import { Stack } from "expo-router";
import { useContext } from "react";
import { TouchableOpacity, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { DarkModeContext } from "../../../../context/Darkmode";
import { useNavigation } from "expo-router";

const ChatLayout = () => {
  const { darkMode } = useContext(DarkModeContext);
  const navigation = useNavigation();

  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: darkMode ? "#0D0D0D" : "white",
        },
        headerTintColor: darkMode ? "white" : "black",
        headerTitleStyle: {
          color: darkMode ? "lightblue" : "black",
          textAlign: "center",
          fontSize: 26,
        },
        headerTitleAlign: "center",
        headerLeft: ({ canGoBack }) =>
          canGoBack ? (
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <View
                style={{
                  backgroundColor: "#0997C2",
                  borderRadius: 20,
                  padding: 5,
                  marginLeft: 10,
                }}
              >
                <Ionicons name="chevron-back" size={24} color="white" />
              </View>
            </TouchableOpacity>
          ) : null,
      }}
    >
      <Stack.Screen name="chatscreen" options={{ title: "Messages" }} />
      <Stack.Screen
        name="chatpage"
        options={({ route }) => ({
          title: route.params?.groupName
            ? route.params.groupName // Display the group chat name
            : "Message",
        })}
      />
    </Stack>
  );
};

export default ChatLayout;
