import { StyleSheet, Text, View } from "react-native";
import type { PaymentStatus } from "../api/payments";
import { colors, fonts } from "../theme";

const CONFIG: Record<PaymentStatus, { label: string; color: string }> = {
  succeeded: { label: "Paid", color: colors.success },
  failed: { label: "Failed", color: colors.danger },
};

/** Small colored pill like Workiz's "Estimate" / "Call back" labels. */
export function StatusPill({ status }: { status: PaymentStatus }) {
  const { label, color } = CONFIG[status];
  return (
    <View style={[styles.pill, { backgroundColor: color }]}>
      <Text style={styles.text}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 3,
    alignSelf: "flex-start",
  },
  text: { fontFamily: fonts.medium, fontSize: 12, color: colors.white },
});
