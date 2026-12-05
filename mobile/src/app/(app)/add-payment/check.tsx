import { StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Button } from "../../../components/Button";
import { TextField } from "../../../components/TextField";
import { Card } from "../../../components/Card";
import { FlowScreen } from "../../../features/add-payment/FlowScreen";
import { AmountSummary } from "../../../features/add-payment/AmountSummary";
import {
  useAddPayment,
  type PaymentDraft,
} from "../../../features/add-payment/AddPaymentContext";
import {
  validateAccountNumber,
  validateCheckNumber,
  validateRoutingNumber,
} from "../../../shared/validation";
import { colors, fonts, radius, spacing } from "../../../theme";

type CheckField = "routingNumber" | "accountNumber" | "checkNumber";

const FIELDS: {
  key: CheckField;
  label: string;
  validate: (value: string) => string | null;
}[] = [
  {
    key: "routingNumber",
    label: "Routing number",
    validate: validateRoutingNumber,
  },
  {
    key: "accountNumber",
    label: "Account number",
    validate: validateAccountNumber,
  },
  { key: "checkNumber", label: "Check number", validate: validateCheckNumber },
];

// Step 3b: checks are scan-only. After scanning, the technician can fix a misread digit.
export default function CheckScreen() {
  const router = useRouter();
  const { draft, update } = useAddPayment();

  const errors = Object.fromEntries(
    FIELDS.map((f) => [f.key, f.validate(draft[f.key])]),
  ) as Record<CheckField, string | null>;
  const hasErrors = Object.values(errors).some(Boolean);

  function scan() {
    router.push({ pathname: "/add-payment/scan", params: { mode: "check" } });
  }

  function edit(key: CheckField, value: string) {
    const changes: Partial<PaymentDraft> = {
      [key]: value.replace(/\D/g, ""),
      manuallyCorrected: true,
    };
    update(changes);
  }

  function handleContinue() {
    if (!hasErrors) router.push("/add-payment/review");
  }

  if (!draft.checkScanned) {
    return (
      <FlowScreen
        title="Check"
        footer={<Button title="Scan check" onPress={scan} />}
      >
        <AmountSummary />
        <Card style={styles.instructions}>
          <View style={styles.checkIllustration}>
            <Text style={styles.micr}>⑆011000015⑆ 000123456789⑈ 1042</Text>
          </View>
          <Text style={styles.instructionsTitle}>
            Scan the front of the check
          </Text>
          <Text style={styles.instructionsText}>
            We read the numbers printed at the bottom of the check: routing,
            account and check number.
          </Text>
        </Card>
      </FlowScreen>
    );
  }

  return (
    <FlowScreen
      title="Check"
      footer={
        <>
          <Button
            title="Review payment"
            onPress={handleContinue}
            disabled={hasErrors}
          />
          <Button title="Rescan check" variant="outline" onPress={scan} />
        </>
      }
    >
      <AmountSummary />

      <View
        style={[styles.banner, hasErrors ? styles.bannerWarn : styles.bannerOk]}
      >
        <Ionicons
          name={hasErrors ? "alert-circle" : "checkmark-circle"}
          size={20}
          color={hasErrors ? colors.danger : colors.success}
        />
        <Text style={styles.bannerText}>
          {hasErrors
            ? "Some numbers look wrong. Fix them or rescan the check."
            : "Check scanned. Please confirm the numbers match the check."}
        </Text>
      </View>

      {FIELDS.map((field) => (
        <TextField
          key={field.key}
          label={field.label}
          value={draft[field.key]}
          onChangeText={(text) => edit(field.key, text)}
          error={errors[field.key]}
          keyboardType="number-pad"
        />
      ))}

      {draft.manuallyCorrected ? (
        <View style={styles.note}>
          <Ionicons name="create-outline" size={14} color={colors.textMuted} />
          <Text style={styles.noteText}>
            Edited manually. This will be noted on the payment.
          </Text>
        </View>
      ) : null}
    </FlowScreen>
  );
}

const styles = StyleSheet.create({
  instructions: { alignItems: "center", gap: spacing.sm },
  checkIllustration: {
    width: "100%",
    height: 120,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: "#F7F3E8",
    justifyContent: "flex-end",
    padding: spacing.sm,
  },
  micr: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.slate,
    letterSpacing: 1,
  },
  instructionsTitle: {
    fontFamily: fonts.semibold,
    fontSize: 16,
    color: colors.text,
    marginTop: spacing.sm,
  },
  instructionsText: {
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.textMuted,
    textAlign: "center",
  },
  banner: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.md,
  },
  bannerOk: { backgroundColor: "#E7F7EF" },
  bannerWarn: { backgroundColor: "#FDECEA" },
  bannerText: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.text,
  },
  note: { flexDirection: "row", alignItems: "center", gap: 6 },
  noteText: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.textMuted,
  },
});
