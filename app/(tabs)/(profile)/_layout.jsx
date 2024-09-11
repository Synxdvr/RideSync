import { Stack, router } from "expo-router";
import { Button } from "react-native";

const ProfileLayout = () => {
  return (
    <Stack>
      <Stack.Screen name="profile" options={{ headerShown: false }} initial />
      <Stack.Screen
        name="editprofile"
        options={{
          headerTitle: "Edit Profile",
          headerTitleAlign: "center",
          headerLeft: () => (
            <Button title="Close" onPress={() => router.back()} />
          ),
        }}
      />
    </Stack>
  );
};

export default ProfileLayout;
