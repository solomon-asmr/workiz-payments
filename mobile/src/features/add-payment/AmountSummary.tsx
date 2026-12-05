import { StyleSheet, Text, View } from "react-native";
import { colors, fonts, spacing } from "../../theme";
import { formatMoney } from "../../utils/format";
import { parseAmountToCents } from "../../shared/validation";
import { useAddPayment } from "./AddPaymentContext";

/** Small reminder at the top of later screens: "$125.50 · Dana Cohen". */
export function AmountSummary() {
  const { draft } = useAddPayment();
  const cents = parseAmountToCents(draft.amountText) ?? 0;
  return (
    <View style={styles.box}>
      <Text style={styles.amount}>{formatMoney(cents)}</Text>
      <Text style={styles.customer}>{draft.customerName.trim()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: "center", paddingVertical: spacing.md },
  amount: { fontFamily: fonts.bold, fontSize: 30, color: colors.slate },
  customer: { fontFamily: fonts.medium, fontSize: 15, color: colors.textMuted },
});
