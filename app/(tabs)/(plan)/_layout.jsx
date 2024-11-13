import { useContext } from "react";
import { Stack } from "expo-router";
import { View, Text } from "react-native";
import { DarkModeContext } from "../../../context/Darkmode";

const PlanLayout = () => {
  const { darkMode } = useContext(DarkModeContext);

  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: darkMode ? "#0D0D0D" : "white",
        },
        headerTintColor: darkMode ? "#fff" : "white",
      }}
    >
      <Stack.Screen name="plan" options={{ headerShown: false }} initial />
      <Stack.Screen
        name="create"
        options={{ title: "Create Trip", headerTitleAlign: "center" }}
      />
      <Stack.Screen
        name="details"
        options={{
          headerTitle: () => (
            <View className="flex items-center py-3">
              <Text className="text-lg font-sbold">Trip Details Plan</Text>
              <Text className="font-sregular">Batch Trip</Text>
            </View>
          ),
          headerTitleAlign: "center",
        }}
      />
      <Stack.Screen name="places" options={{ title: "Places" }} initial />
      <Stack.Screen name="suggest" options={{ headerShown: false }} initial />
    </Stack>
  );
};

export default PlanLayout;
