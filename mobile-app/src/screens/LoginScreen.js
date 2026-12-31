import React, { useState } from "react";
import {
  View,
  Text,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AppTextInput from "../components/AppTextInput";
import AppButton from "../components/AppButton";
import { useAuth } from "../context/AuthContext";
import { validateLoginForm } from "../utils/validation";
import { colors, spacing, radius, typography, shadows } from "../theme/bedtimeTheme";

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState("");
  const [status, setStatus] = useState("");

  const handleLogin = async () => {
    setAuthError("");
    setStatus("");
    const result = validateLoginForm({ email, password });

    if (!result.isValid) {
      setErrors(result.errors);
      return;
    }

    setErrors({});
    const response = await login({ email, password });

    if (!response.ok) {
      setAuthError(response.error);
      return;
    }

    // Never log real passwords in production
    setStatus("Signing you in safely…");
    setPassword("");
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
            <Text style={styles.title}>Welcome back</Text>
            <Text style={styles.subtitle}>
              Sign in to continue your calm bedtime routine.
            </Text>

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
              autoComplete="password"
              hint="Your password is never logged or exposed."
              error={errors.password}
            />

            {authError ? (
              <Text style={styles.errorText} accessibilityLiveRegion="polite">
                {authError}
              </Text>
            ) : null}
            {status ? <Text style={styles.statusText}>{status}</Text> : null}

            <AppButton
              title="Login"
              variant="primary"
              onPress={handleLogin}
              style={styles.submitBtn}
            />

            <View style={styles.footer}>
              <Text style={styles.footerText}>New to RhymeTime? </Text>
              <TouchableOpacity
                onPress={() => navigation.navigate("Register")}
                accessibilityRole="link"
                accessibilityLabel="Go to Register screen"
              >
                <Text style={styles.footerLink}>Register</Text>
              </TouchableOpacity>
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
  submitBtn: {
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
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: spacing.lg,
    paddingTop: spacing.base,
    borderTopWidth: 1,
    borderTopColor: colors.midnight600,
  },
  footerText: {
    color: colors.cream300,
    fontSize: typography.sm,
  },
  footerLink: {
    color: colors.teal400,
    fontSize: typography.sm,
    fontWeight: "600",
  },
});
