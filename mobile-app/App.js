import React from "react";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import AuthStack from "./src/navigation/AuthStack";
import { colors } from "./src/theme/bedtimeTheme";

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

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="light" backgroundColor={colors.midnight900} />
      <NavigationContainer theme={navigationTheme}>
        <AuthStack />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
