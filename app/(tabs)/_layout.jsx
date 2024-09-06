import { View, Text } from "react-native";
import { Tabs } from "expo-router";

const TabsLayout = () => {
  return (
    <Tabs>
      <Tabs.Screen name="home" options={{ headerShown: false }} />
      <Tabs.Screen name="plan" options={{ headerShown: false }} />
      <Tabs.Screen name="maps" options={{ headerShown: false }} />
      <Tabs.Screen name="events" options={{ headerShown: false }} />
      <Tabs.Screen name="profile" options={{ headerShown: false }} />
    </Tabs>
  );
};

export default TabsLayout;
