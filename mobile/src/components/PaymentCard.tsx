import { StyleSheet, Text, View } from "react-native";
import type { Payment } from "../api/payments";
import { colors, fonts, spacing } from "../theme";
import { formatBrand, formatDateTime, formatMoney } from "../utils/format";
import { Card } from "./Card";
import { StatusPill } from "./StatusPill";

/** One payment, in the Workiz job-card style: "PAYMENT #42 | CARD | 2:45 PM". */
export function PaymentCard({ payment }: { payment: Payment }) {
  const detail = payment.card
    ? `${formatBrand(payment.card.brand)} •••• ${payment.card.last4}`
    : `Check #${payment.check?.checkNumber} · Acct •••• ${payment.check?.accountLast4}`;

  return (
    <Card style={styles.card}>
      <Text style={styles.meta} numberOfLines={1}>
        PAYMENT #{payment.number}
        <Text style={styles.divider}> | </Text>
        {payment.method.toUpperCase()}
        <Text style={styles.divider}> | </Text>
        {formatDateTime(payment.createdAt).toUpperCase()}
      </Text>

      <View style={styles.row}>
        <View style={{ flex: 1 }}>
          <Text style={styles.customer} numberOfLines={1}>
            {payment.customerName}
          </Text>
          <Text style={styles.detail} numberOfLines={1}>
            {detail}
          </Text>
        </View>
        <View style={styles.right}>
          <Text
            style={[
              styles.amount,
              payment.status === "failed" && styles.amountFailed,
            ]}
          >
            {formatMoney(payment.amountCents)}
          </Text>
          <StatusPill status={payment.status} />
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: spacing.sm + 4 },
  meta: {
    fontFamily: fonts.medium,
    fontSize: 11,
    color: colors.textMuted,
    letterSpacing: 0.5,
  },
  divider: { color: colors.border },
  row: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: spacing.sm,
    gap: spacing.sm,
  },
  customer: { fontFamily: fonts.semibold, fontSize: 16, color: colors.text },
  detail: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 2,
  },
  right: { alignItems: "flex-end", gap: 6 },
  amount: { fontFamily: fonts.bold, fontSize: 17, color: colors.text },
  amountFailed: { color: colors.textMuted, textDecorationLine: "line-through" },
});
