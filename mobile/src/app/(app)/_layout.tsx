import { Stack } from "expo-router";

// Everything inside (app)/ is only reachable when logged in (see the root layout).
// In the next step this becomes tabs: Home, Reports, and the "+" button.
export default function AppLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
