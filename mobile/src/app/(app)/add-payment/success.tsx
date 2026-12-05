import { StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Button } from "../../../components/Button";
import { useCloseFlow } from "../../../features/add-payment/FlowHeader";
import { formatMoney } from "../../../utils/format";
import { colors, fonts, spacing } from "../../../theme";

// Step 5: done. Home has already been refreshed in the background.
export default function SuccessScreen() {
  const close = useCloseFlow();
  const insets = useSafeAreaInsets();
  const { number, amountCents } = useLocalSearchParams<{
    number: string;
    amountCents: string;
  }>();

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: insets.top,
          paddingBottom: Math.max(insets.bottom, spacing.md),
        },
      ]}
    >
      <View style={styles.center}>
        <View style={styles.circle}>
          <Ionicons name="checkmark" size={56} color={colors.white} />
        </View>
        <Text style={styles.title}>Payment collected</Text>
        <Text style={styles.amount}>{formatMoney(Number(amountCents))}</Text>
        <Text style={styles.subtitle}>Payment #{number}</Text>
      </View>
      <Button title="Done" onPress={close} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
    paddingHorizontal: spacing.lg,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
  },
  circle: {
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: colors.success,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md,
  },
  title: { fontFamily: fonts.bold, fontSize: 24, color: colors.slate },
  amount: { fontFamily: fonts.bold, fontSize: 36, color: colors.slate },
  subtitle: { fontFamily: fonts.medium, fontSize: 15, color: colors.textMuted },
});
