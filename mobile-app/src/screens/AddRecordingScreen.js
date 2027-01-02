import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import AppTextInput from "../components/AppTextInput";
import AppButton from "../components/AppButton";
import { formatDuration } from "../data/sampleContent";
import { colors, spacing, radius, typography, shadows } from "../theme/bedtimeTheme";

const CUSTOM_RECORDINGS_KEY = "@rhymetime_custom_recordings";

const CONTENT_TYPES = [
  { key: "rhyme", label: "Rhyme" },
  { key: "story", label: "Story" },
  { key: "lullaby", label: "Lullaby" },
  { key: "message", label: "Family Message" },
];

export default function AddRecordingScreen({ navigation }) {
  const [title, setTitle] = useState("");
  const [contentType, setContentType] = useState("lullaby");
  const [description, setDescription] = useState("");
  const [contributorName, setContributorName] = useState("");

  const [isRecording, setIsRecording] = useState(false);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [duration, setDuration] = useState(0);
  const [hasRecording, setHasRecording] = useState(false);
  const [permissionError, setPermissionError] = useState("");
  const [formError, setFormError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const handleStartRecording = async () => {
    setFormError("");
    setStatusMessage("");
    setPermissionError("");

    try {
      // Prototype-safe microphone permission check.
      // When expo-av is installed, replace with Audio.requestPermissionsAsync().
      const micGranted = true;
      if (!micGranted) {
        setPermissionError(
          "Microphone permission is required to record. Please allow access in device settings."
        );
        return;
      }

      setIsPreviewing(false);
      setHasRecording(false);
      setDuration(0);
      setIsRecording(true);
      setStatusMessage("Recording in progress…");

      timerRef.current = setInterval(() => {
        setDuration((prev) => prev + 1);
      }, 1000);
    } catch {
      setPermissionError(
        "Unable to access the microphone. Please check permissions and try again."
      );
    }
  };

  const handleStopRecording = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsRecording(false);

    if (duration > 0) {
      setHasRecording(true);
      setStatusMessage(`Recording stopped (${formatDuration(duration)}). Ready to preview or save.`);
    } else {
      setHasRecording(false);
      setFormError("Recording is empty. Please record at least 1 second before saving.");
    }
  };

  const handlePreview = () => {
    if (!hasRecording || duration <= 0) {
      setFormError("No recording to preview yet. Tap Start to record first.");
      return;
    }
    setFormError("");
    setIsPreviewing((prev) => {
      const next = !prev;
      setStatusMessage(next ? "Previewing your recording…" : "Preview paused.");
      return next;
    });
  };

  const handleSave = async () => {
    setFormError("");
    setStatusMessage("");

    if (isRecording) {
      setFormError("Please stop the recording before saving.");
      return;
    }

    if (!hasRecording || duration <= 0) {
      setFormError("Cannot save an empty recording. Please record audio first.");
      return;
    }

    if (!title.trim()) {
      setFormError("Please enter a title for your recording.");
      return;
    }

    if (!contributorName.trim()) {
      setFormError("Please enter the contributor's name.");
      return;
    }

    const newRecording = {
      id: `rec-${Date.now()}`,
      ownerId: "caregiver-demo-1",
      childProfileId: "child-star-1",
      title: title.trim(),
      contentType,
      recordedByRole: contributorName.trim(),
      createdAt: new Date().toISOString(),
      duration,
      mediaUri: `local://recordings/rec-${Date.now()}.m4a`,
      description: description.trim() || "A calm bedtime recording.",
      isFavorite: false,
    };

    try {
      const raw = await AsyncStorage.getItem(CUSTOM_RECORDINGS_KEY);
      const existing = raw ? JSON.parse(raw) : [];
      await AsyncStorage.setItem(
        CUSTOM_RECORDINGS_KEY,
        JSON.stringify([newRecording, ...existing])
      );
    } catch {
      // Non-blocking in prototype
    }

    setStatusMessage("Recording saved to your library.");
    navigation.goBack();
  };

  const handleCancel = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setIsRecording(false);
    setIsPreviewing(false);
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>Add Recording</Text>
        <Text style={styles.subtitle}>
          Capture a calm rhyme, story, lullaby, or family message.
        </Text>

        {/* Form Fields */}
        <View style={styles.card}>
          <AppTextInput
            label="Title"
            value={title}
            onChangeText={(text) => {
              setTitle(text);
              if (formError) setFormError("");
            }}
            placeholder="e.g. Moonlit Whisper"
            autoCapitalize="sentences"
          />

          <Text style={styles.fieldLabel}>Content type</Text>
          <View style={styles.typeRow}>
            {CONTENT_TYPES.map((item) => {
              const selected = contentType === item.key;
              return (
                <TouchableOpacity
                  key={item.key}
                  style={[styles.typeChip, selected && styles.typeChipActive]}
                  onPress={() => setContentType(item.key)}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                >
                  <Text style={[styles.typeChipText, selected && styles.typeChipTextActive]}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <AppTextInput
            label="Contributor name"
            value={contributorName}
            onChangeText={(text) => {
              setContributorName(text);
              if (formError) setFormError("");
            }}
            placeholder="e.g. Mom, Dad, Grandma"
            autoCapitalize="words"
          />

          <AppTextInput
            label="Description"
            value={description}
            onChangeText={setDescription}
            placeholder="Short note about this bedtime recording…"
            autoCapitalize="sentences"
          />
        </View>

        {/* Audio Recorder Panel */}
        <View style={styles.recorderCard}>
          <Text style={styles.recorderLabel}>
            {isRecording ? "RECORDING" : hasRecording ? "READY TO SAVE" : "READY TO RECORD"}
          </Text>
          <Text
            style={styles.durationText}
            accessibilityLabel={`Recording duration ${formatDuration(duration)}`}
          >
            {formatDuration(duration)}
          </Text>

          <View style={styles.controlsRow}>
            <AppButton
              title="Start"
              variant="primary"
              onPress={handleStartRecording}
              style={styles.controlBtn}
              accessibilityLabel="Start recording"
            />
            <AppButton
              title="Stop"
              variant="outline"
              onPress={handleStopRecording}
              style={styles.controlBtn}
              accessibilityLabel="Stop recording"
            />
            <AppButton
              title={isPreviewing ? "Pause" : "Preview"}
              variant="secondary"
              onPress={handlePreview}
              style={styles.controlBtn}
              accessibilityLabel={isPreviewing ? "Pause preview" : "Preview recording"}
            />
          </View>
        </View>

        {permissionError ? (
          <Text style={styles.errorText} accessibilityLiveRegion="polite">
            {permissionError}
          </Text>
        ) : null}

        {formError ? (
          <Text style={styles.errorText} accessibilityLiveRegion="polite">
            {formError}
          </Text>
        ) : null}

        {statusMessage ? (
          <Text style={styles.statusText} accessibilityLiveRegion="polite">
            {statusMessage}
          </Text>
        ) : null}

        {/* Save / Cancel Actions */}
        <View style={styles.footerActions}>
          <AppButton
            title="Save Recording"
            variant="primary"
            onPress={handleSave}
            accessibilityLabel="Save recording"
          />
          <AppButton
            title="Cancel"
            variant="outline"
            onPress={handleCancel}
            accessibilityLabel="Cancel and go back"
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.midnight900,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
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
  card: {
    backgroundColor: colors.midnight800,
    borderWidth: 1,
    borderColor: colors.midnight600,
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...shadows.sm,
  },
  fieldLabel: {
    color: colors.cream200,
    fontSize: typography.sm,
    fontWeight: "500",
    marginBottom: spacing.sm,
  },
  typeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginBottom: spacing.base,
  },
  typeChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.midnight950,
    borderWidth: 1,
    borderColor: colors.midnight600,
  },
  typeChipActive: {
    backgroundColor: colors.lavenderSoft,
    borderColor: colors.lavender400,
  },
  typeChipText: {
    color: colors.cream200,
    fontSize: typography.xs,
    fontWeight: "500",
  },
  typeChipTextActive: {
    color: colors.lavender300,
    fontWeight: "600",
  },
  recorderCard: {
    backgroundColor: colors.midnight800,
    borderWidth: 1,
    borderColor: colors.midnight600,
    borderRadius: radius.xl,
    padding: spacing.lg,
    alignItems: "center",
    marginBottom: spacing.base,
    ...shadows.md,
  },
  recorderLabel: {
    color: colors.teal300,
    fontSize: typography.xs,
    fontWeight: "600",
    letterSpacing: 0.8,
    marginBottom: spacing.xs,
  },
  durationText: {
    color: colors.cream50,
    fontSize: 40,
    fontWeight: "600",
    marginBottom: spacing.lg,
  },
  controlsRow: {
    flexDirection: "row",
    gap: spacing.sm,
    width: "100%",
  },
  controlBtn: {
    flex: 1,
    paddingHorizontal: spacing.sm,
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
  footerActions: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
});
