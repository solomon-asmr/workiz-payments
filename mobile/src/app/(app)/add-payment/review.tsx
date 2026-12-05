import { StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "../../../components/Button";
import { Card } from "../../../components/Card";
import { FlowScreen } from "../../../features/add-payment/FlowScreen";
import {
  useAddPayment,
  type PaymentDraft,
} from "../../../features/add-payment/AddPaymentContext";
import { createPayment, type CreatePaymentBody } from "../../../api/payments";
import { ApiError } from "../../../api/client";
import { queryKeys } from "../../../api/queryKeys";
import {
  detectCardBrand,
  onlyDigits,
  parseAmountToCents,
} from "../../../shared/validation";
import { formatBrand, formatMoney } from "../../../utils/format";
import { colors, fonts, radius, spacing } from "../../../theme";

/** Turns what the technician typed into the exact body the server expects. */
function toRequestBody(draft: PaymentDraft): CreatePaymentBody {
  const base = {
    amountCents: parseAmountToCents(draft.amountText) ?? 0,
    customerName: draft.customerName.trim(),
  };
  if (draft.method === "card") {
    return {
      ...base,
      method: "card",
      cardNumber: onlyDigits(draft.cardNumber),
      expiry: draft.expiry,
      cvv: draft.cvv,
    };
  }
  return {
    ...base,
    method: "check",
    routingNumber: draft.routingNumber,
    accountNumber: draft.accountNumber,
    checkNumber: draft.checkNumber,
    manuallyCorrected: draft.manuallyCorrected,
  };
}

/** Explains each kind of failure in plain words, and what the technician can do. */
function describeError(error: unknown) {
  if (!(error instanceof ApiError)) {
    return {
      title: "Something went wrong",
      text: "Please try again.",
      retry: "Try again",
    };
  }
  switch (error.status) {
    case 402:
      return {
        title: "Payment declined",
        text: "The payment was declined. Try again or use another method.",
        retry: "Try again",
      };
    case 409:
      return {
        title: "Still processing",
        text: "This payment is already being processed. Check again in a moment.",
        retry: "Check again",
      };
    case 400: {
      const details = Object.values(error.fields).flat().join("\n");
      return {
        title: "Please check the details",
        text: details || error.message,
        retry: null,
      };
    }
    default:
      // 0 (no answer), 504 (lost response), 5xx: we don't know if it went through
      return {
        title: "Connection problem",
        text: "We couldn't confirm the payment. Retrying is safe: the customer won't be charged twice.",
        retry: "Retry payment",
      };
  }
}

// Step 4: review, then charge
export default function ReviewScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { draft, getIdempotencyKey } = useAddPayment();
  const amountCents = parseAmountToCents(draft.amountText) ?? 0;

  const payment = useMutation({
    // Same key on every retry, so the server can recognize a repeat
    mutationFn: () => createPayment(toRequestBody(draft), getIdempotencyKey()),
    onSuccess: ({ payment: saved }) => {
      router.replace({
        pathname: "/add-payment/success",
        params: {
          number: String(saved.number),
          amountCents: String(saved.amountCents),
        },
      });
    },
    // Success OR failure: stats changed (failed payments are saved too), so refresh Home + Reports
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.payments }),
  });

  const error = payment.isError ? describeError(payment.error) : null;
  const brand = detectCardBrand(onlyDigits(draft.cardNumber));

  return (
    <FlowScreen
      title="Review"
      showBack={!payment.isPending}
      footer={
        error && !error.retry ? (
          <Button
            title="Edit details"
            variant="outline"
            onPress={() => router.back()}
          />
        ) : (
          <>
            <Button
              title={error?.retry ?? `Charge ${formatMoney(amountCents)}`}
              onPress={() => payment.mutate()}
              loading={payment.isPending}
            />
            {error?.title === "Payment declined" ? (
              <Button
                title="Use another method"
                variant="outline"
                onPress={() => router.dismissTo("/add-payment/method")}
              />
            ) : null}
          </>
        )
      }
    >
      <Card style={styles.summary}>
        <Text style={styles.amount}>{formatMoney(amountCents)}</Text>
        <Text style={styles.customer}>{draft.customerName.trim()}</Text>
        <View style={styles.divider} />

        {draft.method === "card" ? (
          <>
            <Row label="Method" value="Credit card" />
            <Row
              label="Card"
              value={`${brand ? formatBrand(brand) : "Card"} •••• ${onlyDigits(draft.cardNumber).slice(-4)}`}
            />
            <Row label="Expires" value={draft.expiry} />
          </>
        ) : (
          <>
            <Row label="Method" value="Check" />
            <Row label="Check number" value={draft.checkNumber} />
            <Row label="Routing" value={draft.routingNumber} />
            <Row
              label="Account"
              value={`•••• ${draft.accountNumber.slice(-4)}`}
            />
            {draft.manuallyCorrected ? (
              <Row label="Note" value="Edited manually" />
            ) : null}
          </>
        )}
      </Card>

      {payment.isPending ? (
        <Text style={styles.processing}>
          Processing payment… please keep the app open
        </Text>
      ) : null}

      {error ? (
        <View style={styles.errorBox}>
          <Ionicons name="alert-circle" size={22} color={colors.danger} />
          <View style={{ flex: 1 }}>
            <Text style={styles.errorTitle}>{error.title}</Text>
            <Text style={styles.errorText}>{error.text}</Text>
          </View>
        </View>
      ) : null}
    </FlowScreen>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  summary: { alignItems: "stretch" },
  amount: {
    fontFamily: fonts.bold,
    fontSize: 34,
    color: colors.slate,
    textAlign: "center",
  },
  customer: {
    fontFamily: fonts.medium,
    fontSize: 16,
    color: colors.textMuted,
    textAlign: "center",
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
    marginVertical: spacing.md,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 6,
  },
  rowLabel: {
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.textMuted,
  },
  rowValue: { fontFamily: fonts.semibold, fontSize: 15, color: colors.text },
  processing: {
    fontFamily: fonts.medium,
    color: colors.textMuted,
    textAlign: "center",
    marginTop: spacing.md,
  },
  errorBox: {
    flexDirection: "row",
    gap: spacing.sm,
    backgroundColor: "#FDECEA",
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  errorTitle: {
    fontFamily: fonts.semibold,
    fontSize: 15,
    color: colors.danger,
  },
  errorText: {
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.text,
    marginTop: 2,
  },
});
