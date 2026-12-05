import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import type { PaymentMethod } from "../../../api/payments";
import { FlowScreen } from "../../../features/add-payment/FlowScreen";
import { AmountSummary } from "../../../features/add-payment/AmountSummary";
import { useAddPayment } from "../../../features/add-payment/AddPaymentContext";
import { colors, fonts, radius, shadow, spacing } from "../../../theme";

const METHODS: {
  method: PaymentMethod;
  label: string;
  hint: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  {
    method: "card",
    label: "Credit card",
    hint: "Scan or enter manually",
    icon: "card-outline",
  },
  {
    method: "check",
    label: "Check",
    hint: "Scan the check",
    icon: "document-text-outline",
  },
];

// Step 2: choose the payment type (same look as Workiz's "Select payment method" sheet)
export default function PaymentMethodScreen() {
  const router = useRouter();
  const { update } = useAddPayment();

  function choose(method: PaymentMethod) {
    update({ method });
    router.push(method === "card" ? "/add-payment/card" : "/add-payment/check");
  }

  return (
    <FlowScreen title="Payment method">
      <AmountSummary />
      <View style={styles.sheet}>
        <Text style={styles.sheetTitle}>Select payment method</Text>
        {METHODS.map((item, index) => (
          <Pressable
            key={item.method}
            onPress={() => choose(item.method)}
            style={({ pressed }) => [
              styles.row,
              index > 0 && styles.rowBorder,
              pressed && { opacity: 0.6 },
            ]}
            accessibilityRole="button"
          >
            <Ionicons name={item.icon} size={24} color={colors.link} />
            <View style={{ flex: 1 }}>
              <Text style={styles.rowLabel}>{item.label}</Text>
              <Text style={styles.rowHint}>{item.hint}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.slate} />
          </Pressable>
        ))}
      </View>
    </FlowScreen>
  );
}

const styles = StyleSheet.create({
  sheet: {
    backgroundColor: colors.white,
    borderRadius: radius.md,
    padding: spacing.md,
    ...shadow,
  },
  sheetTitle: {
    fontFamily: fonts.semibold,
    fontSize: 15,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  rowBorder: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  rowLabel: { fontFamily: fonts.medium, fontSize: 16, color: colors.text },
  rowHint: { fontFamily: fonts.regular, fontSize: 13, color: colors.textMuted },
});
