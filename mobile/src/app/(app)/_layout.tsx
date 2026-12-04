import { Stack } from "expo-router";

// Everything inside (app)/ is only reachable when logged in (see the root layout).
export default function AppLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      {/* Add Payment slides up over whatever screen you're on */}
      <Stack.Screen name="add-payment" options={{ presentation: "modal" }} />
    </Stack>
  );
}
