import { Stack } from "expo-router";

// The Add Payment flow has several screens (details -> method -> card/check -> result).
// They live in this folder and share this stack. Built in Step 9.
export default function AddPaymentLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
