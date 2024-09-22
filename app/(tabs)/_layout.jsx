import { Text } from "react-native";
import {
  Feather,
  FontAwesome5,
  Entypo,
  MaterialCommunityIcons,
  AntDesign,
} from "@expo/vector-icons";
import { Tabs } from "expo-router";

const TabsLayout = () => {
  const getIcon = (name, color, size) => {
    switch (name) {
      case "home":
        return <Feather name="home" size={size} color={color} />;
      case "(profile)":
        return <FontAwesome5 name="user-circle" size={size} color={color} />;
      case "(maps)":
        return <Entypo name="location" size={size} color={color} />;
      case "(events)":
        return (
          <MaterialCommunityIcons
            name="account-group-outline"
            size={size}
            color={color}
          />
        );
      case "(plan)":
        return <AntDesign name="book" size={size} color={color} />;
      default:
        return null;
    }
  };

  const screens = [
    { name: "home", label: "Home" },
    { name: "(plan)", label: "Plan" },
    { name: "(maps)", label: "Maps" },
    { name: "(events)", label: "Events" },
    { name: "(profile)", label: "Profile" },
  ];

  return (
    <Tabs
      screenOptions={({ route }) => ({
        tabBarActiveTintColor: "#0883AA",
        tabBarInactiveTintColor: "#00000099",
        tabBarStyle: {
          height: 70,
          paddingBottom: 5,
          backgroundColor: "#A9C2E4",
        },
        tabBarHideOnKeyboard: true,
        tabBarIcon: ({ focused, color }) =>
          getIcon(route.name, color, focused ? 30 : 25),
        tabBarLabel: ({ focused }) =>
          focused ? (
            <Text className="font-sbold text-sm">
              {screens.find((screen) => screen.name === route.name)?.label}
            </Text>
          ) : null,
      })}
    >
      {screens.map((screen) => (
        <Tabs.Screen
          key={screen.name}
          name={screen.name}
          options={{ headerShown: false }}
        />
      ))}
    </Tabs>
  );
};

export default TabsLayout;
