import React, { useState } from "react";
import {
  View,
  Text,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AppTextInput from "../components/AppTextInput";
import AppButton from "../components/AppButton";
import { useAuth } from "../context/AuthContext";
import { validateRegisterForm } from "../utils/validation";
import { colors, spacing, radius, typography, shadows } from "../theme/bedtimeTheme";

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState("");
  const [status, setStatus] = useState("");

  const handleRegister = async () => {
    setAuthError("");
    setStatus("");
    const result = validateRegisterForm({ name, email, password, confirmPassword });

    if (!result.isValid) {
      setErrors(result.errors);
      return;
    }

    setErrors({});
    const response = await register({ name, email, password });

    if (!response.ok) {
      setAuthError(response.error);
      return;
    }

    // Never log real passwords in production
    setStatus("Account created! Welcome to RhymeTime.");
    setPassword("");
    setConfirmPassword("");
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.card}>
            <Text style={styles.title}>Create your account</Text>
            <Text style={styles.subtitle}>
              Start your calm bedtime rhymes and stories journey.
            </Text>

            <AppTextInput
              label="Full name"
              value={name}
              onChangeText={(text) => {
                setName(text);
                if (errors.name) setErrors((prev) => ({ ...prev, name: "" }));
              }}
              placeholder="Enter your name"
              autoCapitalize="words"
              autoComplete="name"
              error={errors.name}
            />

            <AppTextInput
              label="Email address"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (errors.email) setErrors((prev) => ({ ...prev, email: "" }));
              }}
              placeholder="you@example.com"
              keyboardType="email-address"
              autoComplete="email"
              error={errors.email}
            />

            <AppTextInput
              label="Password"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (errors.password) setErrors((prev) => ({ ...prev, password: "" }));
              }}
              placeholder="At least 6 characters"
              secureTextEntry
              autoComplete="new-password"
              hint="Passwords are never logged or exposed."
              error={errors.password}
            />

            <AppTextInput
              label="Confirm password"
              value={confirmPassword}
              onChangeText={(text) => {
                setConfirmPassword(text);
                if (errors.confirmPassword) {
                  setErrors((prev) => ({ ...prev, confirmPassword: "" }));
                }
              }}
              placeholder="Re-enter your password"
              secureTextEntry
              autoComplete="new-password"
              error={errors.confirmPassword}
            />

            {authError ? (
              <Text style={styles.errorText} accessibilityLiveRegion="polite">
                {authError}
              </Text>
            ) : null}
            {status ? <Text style={styles.statusText}>{status}</Text> : null}

            <View style={styles.actions}>
              <AppButton
                title="Register"
                variant="secondary"
                onPress={handleRegister}
              />
              <AppButton
                title="Back to Login"
                variant="outline"
                onPress={() => navigation.navigate("Login")}
              />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.midnight900 },
  flex: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    padding: spacing.lg,
  },
  card: {
    backgroundColor: colors.midnight800,
    borderWidth: 1,
    borderColor: colors.midnight600,
    borderRadius: radius.xl,
    padding: spacing.lg,
    ...shadows.md,
  },
  title: {
    fontSize: typography.xxl,
    fontWeight: "600",
    color: colors.cream50,
    marginBottom: spacing.xs,
    textAlign: "center",
  },
  subtitle: {
    fontSize: typography.sm,
    color: colors.cream300,
    textAlign: "center",
    marginBottom: spacing.lg,
  },
  actions: {
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  errorText: {
    color: colors.danger,
    fontSize: typography.sm,
    marginBottom: spacing.sm,
  },
  statusText: {
    color: colors.teal300,
    fontSize: typography.sm,
    marginBottom: spacing.sm,
  },
});
