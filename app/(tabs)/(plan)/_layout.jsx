import { Stack } from "expo-router";

const PlanLayout = () => {
  return (
    <Stack>
      <Stack.Screen name="plan" options={{ headerShown: false }} initial />
      <Stack.Screen name="create" options={{ headerShown: false }} />
    </Stack>
  );
};

export default PlanLayout;
