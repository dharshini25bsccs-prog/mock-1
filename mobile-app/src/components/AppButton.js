import React from "react";
import { TouchableOpacity, Text, StyleSheet } from "react-native";
import { colors, spacing, radius, typography, shadows } from "../theme/bedtimeTheme";

export default function AppButton({
  title,
  onPress,
  variant = "primary",
  style,
  accessibilityLabel,
}) {
  const isPrimary = variant === "primary";
  const isSecondary = variant === "secondary";
  const isOutline = variant === "outline";

  return (
    <TouchableOpacity
      style={[
        styles.base,
        isPrimary && styles.primary,
        isSecondary && styles.secondary,
        isOutline && styles.outline,
        style,
      ]}
      onPress={onPress}
      activeOpacity={0.85}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
    >
      <Text
        style={[
          styles.text,
          (isPrimary || isSecondary) && styles.darkText,
          isOutline && styles.lightText,
        ]}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    alignItems: "center",
    justifyContent: "center",
    ...shadows.sm,
  },
  primary: {
    backgroundColor: colors.lavender400,
  },
  secondary: {
    backgroundColor: colors.teal400,
  },
  outline: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: colors.midnight600,
  },
  text: {
    fontSize: typography.base,
    fontWeight: "600",
  },
  darkText: {
    color: colors.midnight950,
  },
  lightText: {
    color: colors.cream100,
  },
});
