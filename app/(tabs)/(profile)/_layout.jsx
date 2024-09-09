import { Stack, useRouter } from "expo-router";
import { Button } from "react-native";

const ProfileLayout = () => {
  const router = useRouter();

  return (
    <Stack>
      <Stack.Screen name="profile" options={{ headerShown: false }} initial />
      <Stack.Screen
        name="editprofile"
        options={{
          headerTitle: "Edit Profile",
          headerTitleAlign: "center",
          presentation: "modal",
          headerLeft: () => (
            <Button title="Close" onPress={() => router.back()} />
          ),
        }}
      />
    </Stack>
  );
};

export default ProfileLayout;
