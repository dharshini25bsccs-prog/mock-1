import React from "react";
import { View, Text, ActivityIndicator, StyleSheet } from "react-native";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import AuthStack from "./src/navigation/AuthStack";
import AppStack from "./src/navigation/AppStack";
import { AuthProvider, useAuth } from "./src/context/AuthContext";
import { RecordingProvider } from "./src/context/RecordingContext";
import { colors, spacing, typography } from "./src/theme/bedtimeTheme";

const navigationTheme = {
  ...DefaultTheme,
  dark: true,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.lavender400,
    background: colors.midnight900,
    card: colors.midnight800,
    text: colors.cream100,
    border: colors.midnight600,
    notification: colors.teal400,
  },
};

function RootNavigator() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View
        style={styles.loading}
        accessibilityRole="progressbar"
        accessibilityLabel="Checking saved caregiver session"
      >
        <ActivityIndicator size="large" color={colors.lavender400} />
        <Text style={styles.loadingText}>Checking saved caregiver session…</Text>
      </View>
    );
  }

  return user ? <AppStack /> : <AuthStack />;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <RecordingProvider>
          <StatusBar style="light" backgroundColor={colors.midnight900} />
          <NavigationContainer theme={navigationTheme}>
            <RootNavigator />
          </NavigationContainer>
        </RecordingProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.midnight900,
    padding: spacing.lg,
  },
  loadingText: {
    marginTop: spacing.base,
    color: colors.cream200,
    fontSize: typography.sm,
  },
});
