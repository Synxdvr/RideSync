import React, { useEffect, useState } from "react";
import { Text } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import Intro from "../../src/screens/Intro";
import GetStarted from "../../src/screens/GetStarted";
import SignUp from "../../src/screens/SignUp";
import Login from "../../src/screens/Login";
import ForgotPassword from "../../src/screens/ForgotPassword";
import ForgotPassword2 from "../../src/screens/ForgotPassword2";
import ForgotPassword3 from "../../src/screens/ForgotPassword3";
import styles from "../styles/IntroStyle";
import EmailVerification from "../screens/EmailVerification";
import Home from "../screens/Home";
import Maps from "../screens/Maps";
import Profile from "../screens/Profile";
import Plan from "../screens/Plan";
import Events from "../screens/Events";
import Feather from "@expo/vector-icons/Feather";
import AntDesign from "@expo/vector-icons/AntDesign";
import Entypo from "@expo/vector-icons/Entypo";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import Colors from "../constants/Colors";
import Messages from "../screens/Messages";
import Notification from "../screens/Notification";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

export default function App() {
  const [fontsLoaded] = useFonts({
    Satoshi: require("../../assets/fonts/Satoshi.otf"),
    "Satoshi-Bold": require("../../assets/fonts/Satoshi-Bold.otf"),
    "Satoshi-Medium": require("../../assets/fonts/Satoshi-Medium.otf"),
  });

  const [appIsReady, setAppIsReady] = useState(false);

  useEffect(() => {
    async function prepare() {
      try {
        await SplashScreen.preventAutoHideAsync();
        if (fontsLoaded) {
          setAppIsReady(true);
          await SplashScreen.hideAsync();
        }
      } catch (e) {
        console.warn(e);
      }
    }
    prepare();
  }, [fontsLoaded]);

  if (!appIsReady) {
    return null;
  }

  const MyTabs = () => (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, focused }) => {
          let iconName;
          let size = focused ? 30 : 25;

          if (route.name === "Home") {
            iconName = "home";
            return <Feather name={iconName} size={size} color={color} />;
          } else if (route.name === "Profile") {
            iconName = "user-circle";
            return <FontAwesome5 name={iconName} size={size} color={color} />;
          } else if (route.name === "Maps") {
            iconName = "location";
            return <Entypo name={iconName} size={size} color={color} />;
          } else if (route.name === "Events") {
            iconName = "account-group-outline";
            return (
              <MaterialCommunityIcons
                name={iconName}
                size={size}
                color={color}
              />
            );
          } else if (route.name === "Plan") {
            iconName = "book";
            return <AntDesign name={iconName} size={size} color={color} />;
          }
        },
        tabBarActiveTintColor: Colors.light.tint,
        tabBarInactiveTintColor: "#00000099",
        tabBarLabel: ({ focused }) =>
          focused ? (
            <Text style={{ fontFamily: "Satoshi-Bold" }}>{route.name}</Text>
          ) : null,
        headerShown: false,
        tabBarStyle: {
          height: 70,
          paddingBottom: 5,
          backgroundColor: "#A9C2E4",
        },
        tabBarLabelStyle: {
          fontSize: 60,
        },
        tabBarHideOnKeyboard: true,
      })}
    >
      <Tab.Screen name="Home" component={Home} />
      <Tab.Screen name="Plan" component={Plan} />
      <Tab.Screen name="Maps" component={Maps} />
      <Tab.Screen name="Events" component={Events} />
      <Tab.Screen name="Profile" component={Profile} />
    </Tab.Navigator>
  );

  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Intro">
        <Stack.Screen
          name="Intro"
          component={Intro}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="GetStarted"
          component={GetStarted}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="SignUp"
          component={SignUp}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Login"
          component={Login}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="EmailVerification"
          component={EmailVerification}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="MyTabs"
          component={MyTabs}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Notification"
          component={Notification}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Messages"
          component={Messages}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="ForgotPassword"
          component={ForgotPassword}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="ForgotPassword2"
          component={ForgotPassword2}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="ForgotPassword3"
          component={ForgotPassword3}
          options={{ headerShown: false }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
