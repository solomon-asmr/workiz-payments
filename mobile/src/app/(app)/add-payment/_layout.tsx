import { Stack } from "expo-router";
import { AddPaymentProvider } from "../../../features/add-payment/AddPaymentContext";

// All Add Payment screens share one draft (amount, customer, card/check details).
// The provider lives here, so the draft exists while the flow is open
// and is thrown away when the modal closes.
export default function AddPaymentLayout() {
  return (
    <AddPaymentProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="method" />
        <Stack.Screen name="card" />
        <Stack.Screen name="check" />
        <Stack.Screen name="scan" options={{ animation: "fade" }} />
        <Stack.Screen name="review" />
        <Stack.Screen name="success" options={{ gestureEnabled: false }} />
      </Stack>
    </AddPaymentProvider>
  );
}
