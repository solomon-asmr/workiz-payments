import { StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Button } from "../../../components/Button";
import { colors, fonts, spacing } from "../../../theme";

// Placeholder: the real Add Payment flow is built in Step 9.
export default function AddPaymentScreen() {
  const router = useRouter();
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Add Payment: coming in Step 9</Text>
      <Button title="Close" variant="outline" onPress={() => router.back()} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: spacing.lg,
    gap: spacing.md,
    backgroundColor: colors.white,
  },
  text: {
    fontFamily: fonts.medium,
    color: colors.textMuted,
    textAlign: "center",
  },
});
