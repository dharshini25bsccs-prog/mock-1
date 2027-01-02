import React, { useEffect, useRef, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Audio } from "expo-av";
import AppButton from "../components/AppButton";
import { formatSleepTimer } from "../utils/bedtimeUtils";
import { colors, spacing, radius, typography, shadows } from "../theme/bedtimeTheme";

const DURATION_OPTIONS = [
  { key: 300, label: "5 min" },
  { key: 600, label: "10 min" },
  { key: 900, label: "15 min" },
  { key: 1800, label: "30 min" },
  { key: 2700, label: "45 min" },
];

export default function SleepTimerScreen({ navigation }) {
  const [selectedSeconds, setSelectedSeconds] = useState(900); // default 15 min
  const [remainingSeconds, setRemainingSeconds] = useState(900);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  const timerRef = useRef(null);
  const soundRef = useRef(null);

  const clearTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const stopAudioSafely = async () => {
    if (soundRef.current) {
      try {
        await soundRef.current.stopAsync();
        await soundRef.current.unloadAsync();
      } catch {
        // Ignore cleanup errors
      }
      soundRef.current = null;
    }
  };

  // Clean up timers and audio resources when leaving the screen
  useEffect(() => {
    return () => {
      clearTimer();
      stopAudioSafely();
    };
  }, []);

  // Ensure playback stops cleanly when the countdown reaches 0
  useEffect(() => {
    if (!isRunning) return;

    timerRef.current = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearTimer();
          setIsRunning(false);
          setIsPaused(false);
          stopAudioSafely();
          Audio.setAudioModeAsync({
            allowsRecordingIOS: false,
            staysActiveInBackground: false,
          }).catch(() => {});
          setStatusMessage("Sleep timer ended. Playback stopped gently.");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearTimer();
  }, [isRunning]);

  const handleSelectDuration = (seconds) => {
    if (isRunning) return;
    setSelectedSeconds(seconds);
    setRemainingSeconds(seconds);
    setIsPaused(false);
    setStatusMessage("");
  };

  const handleStart = () => {
    const startFrom = remainingSeconds > 0 ? remainingSeconds : selectedSeconds;
    setRemainingSeconds(startFrom);
    setIsRunning(true);
    setIsPaused(false);
    setStatusMessage("Sleep timer started. Screen will dim gradually.");
  };

  const handlePause = () => {
    clearTimer();
    setIsRunning(false);
    setIsPaused(true);
    setStatusMessage("Sleep timer paused.");
  };

  const handleResume = () => {
    if (remainingSeconds <= 0) {
      handleStart();
      return;
    }
    setIsRunning(true);
    setIsPaused(false);
    setStatusMessage("Sleep timer resumed.");
  };

  const handleCancel = async () => {
    clearTimer();
    await stopAudioSafely();
    setIsRunning(false);
    setIsPaused(false);
    setRemainingSeconds(selectedSeconds);
    setStatusMessage("Sleep timer canceled.");
  };

  // Gradual dimming: deepens calmly from 0 up to 0.58 as timer counts down
  const progress =
    selectedSeconds > 0 ? 1 - remainingSeconds / selectedSeconds : 0;
  const dimOpacity = isRunning || isPaused ? Math.min(0.58, progress * 0.58) : 0;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="Go back to Home"
        >
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Sleep Timer</Text>
        <Text style={styles.subtitle}>
          Set a calm countdown that gradually dims the screen and stops playback.
        </Text>

        {/* Remaining Time Display */}
        <View style={styles.timerCard}>
          <Text style={styles.timerLabel}>
            {isRunning ? "COUNTING DOWN" : isPaused ? "PAUSED" : "REMAINING TIME"}
          </Text>
          <Text
            style={styles.timerValue}
            accessibilityLabel={`Remaining time ${formatSleepTimer(remainingSeconds)}`}
          >
            {formatSleepTimer(remainingSeconds)}
          </Text>

          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${Math.max(0, Math.min(100, progress * 100))}%` },
              ]}
            />
          </View>
        </View>

        {/* Duration Selector */}
        <Text style={styles.sectionTitle}>Select Duration</Text>
        <View style={styles.durationRow}>
          {DURATION_OPTIONS.map((opt) => {
            const selected = selectedSeconds === opt.key;
            return (
              <TouchableOpacity
                key={opt.key}
                style={[styles.chip, selected && styles.chipActive]}
                onPress={() => handleSelectDuration(opt.key)}
                disabled={isRunning}
                accessibilityRole="button"
                accessibilityState={{ selected, disabled: isRunning }}
              >
                <Text style={[styles.chipText, selected && styles.chipTextActive]}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {statusMessage ? (
          <Text style={styles.statusText} accessibilityLiveRegion="polite">
            {statusMessage}
          </Text>
        ) : null}

        {/* Start / Pause / Resume / Cancel Controls */}
        <View style={styles.actions}>
          {!isRunning && !isPaused ? (
            <AppButton
              title="Start"
              variant="primary"
              onPress={handleStart}
              accessibilityLabel="Start sleep timer"
            />
          ) : null}

          {isRunning ? (
            <AppButton
              title="Pause"
              variant="secondary"
              onPress={handlePause}
              accessibilityLabel="Pause sleep timer"
            />
          ) : null}

          {isPaused ? (
            <AppButton
              title="Resume"
              variant="primary"
              onPress={handleResume}
              accessibilityLabel="Resume sleep timer"
            />
          ) : null}

          <AppButton
            title="Cancel"
            variant="outline"
            onPress={handleCancel}
            accessibilityLabel="Cancel sleep timer"
          />
        </View>
      </View>

      {/* Gradual Non-Blocking Dimming Overlay */}
      {dimOpacity > 0 ? (
        <View
          pointerEvents="none"
          style={[
            styles.dimOverlay,
            { backgroundColor: `rgba(5, 8, 18, ${dimOpacity.toFixed(2)})` },
          ]}
        />
      ) : null}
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
    padding: spacing.lg,
  },
  backBtn: {
    alignSelf: "flex-start",
    paddingVertical: spacing.xs,
    marginBottom: spacing.sm,
  },
  backText: {
    color: colors.teal300,
    fontSize: typography.sm,
    fontWeight: "600",
  },
  title: {
    color: colors.cream50,
    fontSize: typography.xxl,
    fontWeight: "600",
    marginBottom: spacing.xs,
  },
  subtitle: {
    color: colors.cream300,
    fontSize: typography.sm,
    marginBottom: spacing.lg,
  },
  timerCard: {
    backgroundColor: colors.midnight800,
    borderWidth: 1,
    borderColor: colors.midnight600,
    borderRadius: radius.xl,
    padding: spacing.xl,
    alignItems: "center",
    marginBottom: spacing.lg,
    ...shadows.md,
  },
  timerLabel: {
    color: colors.teal300,
    fontSize: typography.xs,
    fontWeight: "600",
    letterSpacing: 0.8,
    marginBottom: spacing.sm,
  },
  timerValue: {
    color: colors.cream50,
    fontSize: 48,
    fontWeight: "600",
    marginBottom: spacing.base,
  },
  progressTrack: {
    width: "100%",
    height: 6,
    borderRadius: radius.full,
    backgroundColor: colors.midnight950,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: colors.lavender400,
    borderRadius: radius.full,
  },
  sectionTitle: {
    color: colors.cream50,
    fontSize: typography.base,
    fontWeight: "600",
    marginBottom: spacing.sm,
  },
  durationRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  chip: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    minHeight: 40,
    borderRadius: radius.full,
    backgroundColor: colors.midnight800,
    borderWidth: 1,
    borderColor: colors.midnight600,
    justifyContent: "center",
  },
  chipActive: {
    backgroundColor: colors.lavenderSoft,
    borderColor: colors.lavender400,
  },
  chipText: {
    color: colors.cream200,
    fontSize: typography.xs,
    fontWeight: "500",
  },
  chipTextActive: {
    color: colors.lavender300,
    fontWeight: "600",
  },
  statusText: {
    color: colors.teal300,
    fontSize: typography.sm,
    marginBottom: spacing.md,
  },
  actions: {
    gap: spacing.sm,
  },
  dimOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
});
