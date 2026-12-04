import { Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { colors, shadow } from "../theme";

/** The yellow floating "+" button from the Workiz app. Opens the Add Payment flow. */
export function AddPaymentButton({ bottom }: { bottom: number }) {
  const router = useRouter();
  return (
    <Pressable
      onPress={() => router.push("/add-payment")}
      accessibilityRole="button"
      accessibilityLabel="Add payment"
      style={({ pressed }) => [
        styles.fab,
        { bottom },
        pressed && { transform: [{ scale: 0.94 }] },
      ]}
    >
      <Ionicons name="add" size={32} color={colors.slate} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: "absolute",
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    ...shadow,
    shadowOpacity: 0.25,
    elevation: 6,
  },
});
