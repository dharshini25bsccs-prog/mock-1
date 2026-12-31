import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AppButton from "../components/AppButton";
import { colors, spacing, radius, typography, shadows } from "../theme/bedtimeTheme";

export default function WelcomeScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.card}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>BEDTIME STORIES &amp; RHYMES</Text>
          </View>

          <Text style={styles.title}>
            Rhyme<Text style={styles.titleAccent}>Time</Text>
          </Text>

          <Text style={styles.tagline}>
            Gentle rhymes, soft melodies, and calm stories crafted for peaceful nights.
          </Text>

          <View style={styles.actions}>
            <AppButton
              title="Login"
              variant="primary"
              onPress={() => navigation.navigate("Login")}
            />
            <AppButton
              title="Register"
              variant="outline"
              onPress={() => navigation.navigate("Register")}
            />
          </View>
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
    alignSelf: "flex-start",
    backgroundColor: colors.lavenderSoft,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    marginBottom: spacing.md,
  },
  badgeText: {
    color: colors.lavender300,
    fontSize: typography.xs,
    fontWeight: "600",
    letterSpacing: 0.6,
  },
  title: {
    fontSize: typography.hero,
    fontWeight: "600",
    color: colors.cream50,
    marginBottom: spacing.md,
  },
  titleAccent: {
    color: colors.lavender300,
  },
  tagline: {
    fontSize: typography.lg,
    lineHeight: 28,
    color: colors.cream200,
    marginBottom: spacing.xl,
  },
  actions: {
    gap: spacing.md,
  },
});
