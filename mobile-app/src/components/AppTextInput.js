import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { colors, spacing, radius, typography } from "../theme/bedtimeTheme";

export default function AppTextInput({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry = false,
  keyboardType = "default",
  autoCapitalize = "none",
  autoComplete = "off",
  hint,
  error,
  accessibilityLabel,
}) {
  const [hidden, setHidden] = useState(secureTextEntry);

  return (
    <View style={styles.container}>
      {label ? <Text style={styles.label}>{label}</Text> : null}

      <View style={styles.inputRow}>
        <TextInput
          style={[
            styles.input,
            secureTextEntry && styles.inputWithToggle,
            error && styles.inputError,
          ]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.cream300}
          secureTextEntry={secureTextEntry ? hidden : false}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoComplete={autoComplete}
          accessibilityLabel={accessibilityLabel || label}
        />

        {secureTextEntry ? (
          <TouchableOpacity
            style={styles.toggleBtn}
            onPress={() => setHidden((prev) => !prev)}
            accessibilityRole="button"
            accessibilityLabel={hidden ? "Show password" : "Hide password"}
            accessibilityState={{ selected: !hidden }}
          >
            <Text style={styles.toggleText}>{hidden ? "Show" : "Hide"}</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {error ? (
        <Text style={styles.errorText} accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : hint ? (
        <Text style={styles.hintText}>{hint}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.base,
  },
  label: {
    fontSize: typography.sm,
    fontWeight: "500",
    color: colors.cream200,
    marginBottom: spacing.sm,
  },
  inputRow: {
    position: "relative",
    justifyContent: "center",
  },
  input: {
    minHeight: 48,
    backgroundColor: colors.midnight950,
    borderWidth: 1,
    borderColor: colors.midnight600,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.base,
    color: colors.cream50,
    fontSize: typography.base,
  },
  inputWithToggle: {
    paddingRight: 72,
  },
  inputError: {
    borderColor: colors.danger,
  },
  toggleBtn: {
    position: "absolute",
    right: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.sm,
    backgroundColor: colors.lavenderSoft,
  },
  toggleText: {
    color: colors.lavender300,
    fontSize: typography.xs,
    fontWeight: "600",
  },
  hintText: {
    marginTop: spacing.xs,
    fontSize: typography.xs,
    color: colors.cream300,
  },
  errorText: {
    marginTop: spacing.xs,
    fontSize: typography.xs,
    color: colors.danger,
  },
});
