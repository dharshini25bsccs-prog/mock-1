import React from "react";
import { View, ActivityIndicator, StyleSheet } from "react-native";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import AuthStack from "./src/navigation/AuthStack";
import HomeScreen from "./src/screens/HomeScreen";
import { AuthProvider, useAuth } from "./src/context/AuthContext";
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

function RootNavigator() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={colors.lavender400} />
      </View>
    );
  }

  return user ? <HomeScreen /> : <AuthStack />;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar style="light" backgroundColor={colors.midnight900} />
        <NavigationContainer theme={navigationTheme}>
          <RootNavigator />
        </NavigationContainer>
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
  },
});
