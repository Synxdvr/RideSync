import {
  Feather,
  FontAwesome5,
  Entypo,
  MaterialCommunityIcons,
  AntDesign,
} from "@expo/vector-icons";
import { useContext } from "react";
import { Text } from "react-native";
import { Tabs } from "expo-router";
import { DarkModeContext } from "../../context/Darkmode";

const TabsLayout = () => {
  const { darkMode } = useContext(DarkModeContext);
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
        tabBarInactiveTintColor: darkMode ? "#929292" : "#00000099",
        tabBarStyle: {
          height: 70,
          paddingBottom: 5,
          backgroundColor: darkMode ? "#292E2E" : "#A9C2E4",
        },
        tabBarHideOnKeyboard: true,
        tabBarIcon: ({ focused, color }) =>
          getIcon(route.name, color, focused ? 30 : 25),
        tabBarLabel: ({ focused }) =>
          focused ? (
            <Text
              className={`text-sm font-sbold ${
                darkMode ? "text-white" : "text-black"
              }`}
            >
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
