import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AppButton from "../components/AppButton";
import { useAuth } from "../context/AuthContext";
import { colors, spacing, radius, typography, shadows } from "../theme/bedtimeTheme";

export default function HomeScreen() {
  const { user, logout } = useAuth();

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.card}>
          <Text style={styles.badge}>GOOD EVENING</Text>
          <Text style={styles.title}>
            Welcome, {user?.name || "Dreamer"}
          </Text>
          <Text style={styles.subtitle}>
            You are signed in as {user?.email}. Enjoy calm rhymes and bedtime stories.
          </Text>
          <AppButton
            title="Logout"
            variant="outline"
            onPress={logout}
            accessibilityLabel="Logout of RhymeTime"
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.midnight900,
  },
  container: {
    flex: 1,
    justifyContent: "center",
    padding: spacing.lg,
  },
  card: {
    backgroundColor: colors.midnight800,
    borderWidth: 1,
    borderColor: colors.midnight600,
    borderRadius: radius.xl,
    padding: spacing.xl,
    ...shadows.md,
  },
  badge: {
    color: colors.teal300,
    fontSize: typography.xs,
    fontWeight: "600",
    letterSpacing: 0.8,
    marginBottom: spacing.sm,
  },
  title: {
    fontSize: typography.xxl,
    fontWeight: "600",
    color: colors.cream50,
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: typography.base,
    lineHeight: 24,
    color: colors.cream200,
    marginBottom: spacing.xl,
  },
});
