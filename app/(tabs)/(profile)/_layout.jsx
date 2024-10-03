import { Stack } from "expo-router";

const ProfileLayout = () => {
  return (
    <Stack>
      <Stack.Screen name="profile" options={{ headerShown: false }} initial />
      <Stack.Screen
        name="editprofile"
        options={{ title: "Edit Profile", headerTitleAlign: "center" }}
      />
      <Stack.Screen
        name="emailsettings"
        options={{ title: "Email Settings", headerTitleAlign: "center" }}
      />
    </Stack>
  );
};

export default ProfileLayout;
