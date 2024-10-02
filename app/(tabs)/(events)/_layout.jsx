import { Stack } from "expo-router";

const EventsLayout = () => {
  return (
    <Stack>
      <Stack.Screen name="events" options={{ headerShown: false }} />
      <Stack.Screen name="eventDetails" options={{ headerShown: false }} />
    </Stack>
  );
};

export default EventsLayout;
