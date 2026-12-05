import { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { useRouter } from "expo-router";
import { Button } from "../../../components/Button";
import { TextField } from "../../../components/TextField";
import { FlowScreen } from "../../../features/add-payment/FlowScreen";
import { useAddPayment } from "../../../features/add-payment/AddPaymentContext";
import {
  parseAmountToCents,
  validateAmountCents,
  validateCustomerName,
} from "../../../shared/validation";
import { formatAmountInput } from "../../../utils/inputMasks";
import { colors, fonts, spacing } from "../../../theme";

// Step 1 of the flow: how much, and who is paying
export default function PaymentDetailsScreen() {
  const router = useRouter();
  const { draft, update } = useAddPayment();
  const [errors, setErrors] = useState<{
    amount?: string | null;
    customer?: string | null;
  }>({});

  function handleContinue() {
    const cents = parseAmountToCents(draft.amountText);
    const amountError =
      cents === null ? "Enter a valid amount" : validateAmountCents(cents);
    const customerError = validateCustomerName(draft.customerName);
    setErrors({ amount: amountError, customer: customerError });
    if (!amountError && !customerError) router.push("/add-payment/method");
  }

  return (
    <FlowScreen
      title="New payment"
      showBack={false}
      footer={<Button title="Continue" onPress={handleContinue} />}
    >
      <Text style={styles.label}>Amount</Text>
      <View
        style={[
          styles.amountBox,
          errors.amount && { borderColor: colors.danger },
        ]}
      >
        <Text style={styles.dollar}>$</Text>
        <TextInput
          value={draft.amountText}
          onChangeText={(text) =>
            update({ amountText: formatAmountInput(text) })
          }
          placeholder="0.00"
          placeholderTextColor={colors.border}
          keyboardType="decimal-pad"
          autoFocus
          style={styles.amountInput}
          accessibilityLabel="Amount in dollars"
        />
      </View>
      {errors.amount ? <Text style={styles.error}>{errors.amount}</Text> : null}

      <View style={{ height: spacing.lg }} />
      <TextField
        label="Customer"
        placeholder="Customer full name"
        value={draft.customerName}
        onChangeText={(text) => update({ customerName: text })}
        error={errors.customer}
        autoCapitalize="words"
        textContentType="name"
        returnKeyType="next"
        onSubmitEditing={handleContinue}
      />
    </FlowScreen>
  );
}

const styles = StyleSheet.create({
  label: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.text,
    marginBottom: 6,
  },
  amountBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    height: 84,
  },
  dollar: {
    fontFamily: fonts.semibold,
    fontSize: 36,
    color: colors.textMuted,
    marginRight: 6,
  },
  amountInput: {
    flex: 1,
    fontFamily: fonts.bold,
    fontSize: 40,
    color: colors.slate,
    height: "100%",
  },
  error: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.danger,
    marginTop: 4,
  },
});
