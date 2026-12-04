import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../../auth/AuthProvider";
import { Button } from "../../components/Button";
import { colors, fonts, spacing } from "../../theme";

// Temporary Home screen: proves login + session work. Replaced in Step 8.
export default function HomeScreen() {
  const { state, signOut } = useAuth();
  const name = state.status === "signedIn" ? state.user.name : "";

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.content}>
        <Text style={styles.title}>Hey {name} 👋</Text>
        <Text style={styles.subtitle}>You are logged in.</Text>
        <Button title="Logout" variant="outline" onPress={signOut} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: {
    flex: 1,
    justifyContent: "center",
    padding: spacing.lg,
    gap: spacing.md,
  },
  title: { fontFamily: fonts.bold, fontSize: 26, color: colors.slate },
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: 16,
    color: colors.textMuted,
  },
});
