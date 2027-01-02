import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import HomeScreen from "../screens/HomeScreen";
import LibraryScreen from "../screens/LibraryScreen";
import AddRecordingScreen from "../screens/AddRecordingScreen";
import BedtimeRoutineScreen from "../screens/BedtimeRoutineScreen";
import SleepTimerScreen from "../screens/SleepTimerScreen";
import FamilyMessagesScreen from "../screens/FamilyMessagesScreen";
import { colors } from "../theme/bedtimeTheme";

const Stack = createNativeStackNavigator();

export default function AppStack() {
  return (
    <Stack.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.midnight900 },
        animation: "fade", // Calm transition with no flashing
      }}
    >
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="Library" component={LibraryScreen} />
      <Stack.Screen name="AddRecording" component={AddRecordingScreen} />
      <Stack.Screen name="BedtimeRoutine" component={BedtimeRoutineScreen} />
      <Stack.Screen name="SleepTimer" component={SleepTimerScreen} />
      <Stack.Screen name="FamilyMessages" component={FamilyMessagesScreen} />
    </Stack.Navigator>
  );
}
