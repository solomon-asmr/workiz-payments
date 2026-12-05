import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Button } from "../../../components/Button";
import { TextField } from "../../../components/TextField";
import { FlowScreen } from "../../../features/add-payment/FlowScreen";
import { AmountSummary } from "../../../features/add-payment/AmountSummary";
import { useAddPayment } from "../../../features/add-payment/AddPaymentContext";
import {
  detectCardBrand,
  onlyDigits,
  validateCardNumber,
  validateCvv,
  validateExpiry,
} from "../../../shared/validation";
import {
  formatCardNumberInput,
  formatExpiryInput,
} from "../../../utils/inputMasks";
import { formatBrand } from "../../../utils/format";
import { colors, fonts, spacing } from "../../../theme";

type Errors = {
  cardNumber?: string | null;
  expiry?: string | null;
  cvv?: string | null;
};

// Step 3a: card details, scanned with the camera or typed in
export default function CardScreen() {
  const router = useRouter();
  const { draft, update } = useAddPayment();
  const [errors, setErrors] = useState<Errors>({});

  const brand = detectCardBrand(onlyDigits(draft.cardNumber));

  function handleContinue() {
    const newErrors: Errors = {
      cardNumber: validateCardNumber(draft.cardNumber),
      expiry: validateExpiry(draft.expiry),
      cvv: validateCvv(draft.cvv, brand),
    };
    setErrors(newErrors);
    if (!newErrors.cardNumber && !newErrors.expiry && !newErrors.cvv)
      router.push("/add-payment/review");
  }

  return (
    <FlowScreen
      title="Credit card"
      footer={<Button title="Review payment" onPress={handleContinue} />}
    >
      <AmountSummary />

      <Button
        title="Scan card with camera"
        variant="outline"
        onPress={() =>
          router.push({
            pathname: "/add-payment/scan",
            params: { mode: "card" },
          })
        }
        style={{ marginBottom: spacing.md }}
      />
      <View style={styles.dividerRow}>
        <View style={styles.line} />
        <Text style={styles.or}>or enter manually</Text>
        <View style={styles.line} />
      </View>

      <TextField
        label={brand ? `Card number · ${formatBrand(brand)}` : "Card number"}
        placeholder="1234 5678 9012 3456"
        value={draft.cardNumber}
        onChangeText={(text) =>
          update({ cardNumber: formatCardNumberInput(text) })
        }
        error={errors.cardNumber}
        keyboardType="number-pad"
        textContentType="creditCardNumber"
        autoComplete="cc-number"
      />
      <View style={styles.row}>
        <View style={{ flex: 1 }}>
          <TextField
            label="Expiry"
            placeholder="MM/YY"
            value={draft.expiry}
            onChangeText={(text) => update({ expiry: formatExpiryInput(text) })}
            error={errors.expiry}
            keyboardType="number-pad"
            maxLength={5}
            autoComplete="cc-exp"
          />
        </View>
        <View style={{ flex: 1 }}>
          <TextField
            label="CVV"
            placeholder={brand === "amex" ? "4 digits" : "3 digits"}
            value={draft.cvv}
            onChangeText={(text) =>
              update({ cvv: text.replace(/\D/g, "").slice(0, 4) })
            }
            error={errors.cvv}
            keyboardType="number-pad"
            secure
            maxLength={4}
            autoComplete="cc-csc"
          />
        </View>
      </View>

      <View style={styles.note}>
        <Ionicons name="lock-closed" size={14} color={colors.textMuted} />
        <Text style={styles.noteText}>
          Only the last 4 digits are stored. The CVV is never stored.
        </Text>
      </View>
    </FlowScreen>
  );
}

const styles = StyleSheet.create({
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  line: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
  },
  or: { fontFamily: fonts.regular, fontSize: 13, color: colors.textMuted },
  row: { flexDirection: "row", gap: spacing.md },
  note: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: spacing.sm,
  },
  noteText: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.textMuted,
  },
});
