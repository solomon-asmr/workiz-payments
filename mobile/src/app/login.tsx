import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../auth/AuthProvider";
import { ApiError } from "../api/client";
import { Button } from "../components/Button";
import { TextField } from "../components/TextField";
import { colors, fonts, spacing } from "../theme";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginScreen() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
    form?: string;
  }>({});
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    // 1. Check on the phone first: instant feedback, no network needed
    const newErrors: typeof errors = {};
    if (!EMAIL_PATTERN.test(email.trim()))
      newErrors.email = "Enter a valid email";
    if (!password) newErrors.password = "Password is required";
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    // 2. Ask the server (it checks again and decides)
    setLoading(true);
    try {
      await signIn(email.trim(), password);
      // No navigate() needed: the layout sees "signedIn" and shows the app
    } catch (error) {
      setErrors({
        form:
          error instanceof ApiError ? error.message : "Something went wrong",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.logo}>
            <Text style={styles.logoText}>WORKIZ</Text>
          </View>
          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>Sign in to collect payments</Text>

          <TextField
            placeholder="Your business email"
            value={email}
            onChangeText={setEmail}
            error={errors.email}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            textContentType="emailAddress"
            autoComplete="email"
            returnKeyType="next"
          />
          <TextField
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            error={errors.password}
            secure
            textContentType="password"
            autoComplete="password"
            returnKeyType="go"
            onSubmitEditing={handleLogin}
          />

          {errors.form ? (
            <Text style={styles.formError}>{errors.form}</Text>
          ) : null}

          <Button
            title="Login"
            onPress={handleLogin}
            loading={loading}
            style={{ marginTop: spacing.sm }}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.white },
  content: { flexGrow: 1, justifyContent: "center", padding: spacing.lg },
  logo: {
    alignSelf: "center",
    backgroundColor: colors.primary,
    borderColor: colors.slate,
    borderWidth: 3,
    borderRadius: 999,
    paddingHorizontal: 22,
    paddingVertical: 6,
    marginBottom: spacing.lg,
  },
  logoText: {
    fontFamily: fonts.bold,
    fontSize: 22,
    color: colors.slate,
    letterSpacing: 1,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: 28,
    color: colors.slate,
    textAlign: "center",
  },
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: 16,
    color: colors.textMuted,
    textAlign: "center",
    marginBottom: spacing.xl,
  },
  formError: {
    fontFamily: fonts.medium,
    color: colors.danger,
    textAlign: "center",
    marginBottom: spacing.sm,
  },
});
