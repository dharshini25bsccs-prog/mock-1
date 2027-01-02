import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  AppState,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Audio } from "expo-av";
import AppTextInput from "../components/AppTextInput";
import AppButton from "../components/AppButton";
import { useRecordings } from "../context/RecordingContext";
import { formatDuration } from "../data/sampleContent";
import { colors, spacing, radius, typography, shadows } from "../theme/bedtimeTheme";

const CONTENT_TYPES = [
  { key: "rhyme", label: "Rhyme" },
  { key: "story", label: "Story" },
  { key: "lullaby", label: "Lullaby" },
  { key: "message", label: "Family Message" },
];

export default function AddRecordingScreen({ navigation, route }) {
  const editingRecording = route?.params?.editingRecording || null;
  const isEditing = Boolean(editingRecording);

  const { addRecording, updateRecording } = useRecordings();
  const [title, setTitle] = useState(editingRecording?.title || "");
  const [contentType, setContentType] = useState(
    editingRecording?.contentType || "lullaby"
  );
  const [description, setDescription] = useState(
    editingRecording?.description || ""
  );
  const [contributorName, setContributorName] = useState(
    editingRecording?.recordedByRole || ""
  );

  const [isRecording, setIsRecording] = useState(false);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [duration, setDuration] = useState(editingRecording?.duration || 0);
  const [recordingUri, setRecordingUri] = useState(
    editingRecording?.mediaUri || null
  );
  const [permissionError, setPermissionError] = useState("");
  const [formError, setFormError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  const recordingRef = useRef(null);
  const soundRef = useRef(null);
  const timerRef = useRef(null);

  const clearTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const unloadSound = async () => {
    if (soundRef.current) {
      try {
        await soundRef.current.stopAsync();
        await soundRef.current.unloadAsync();
      } catch {
        // Ignore cleanup errors
      }
      soundRef.current = null;
    }
    setIsPreviewing(false);
  };

  // Stop recording safely if the app is interrupted or backgrounded (no background recording)
  useEffect(() => {
    const subscription = AppState.addEventListener("change", async (nextState) => {
      if (nextState !== "active") {
        if (recordingRef.current) {
          try {
            clearTimer();
            await recordingRef.current.stopAndUnloadAsync();
            const uri = recordingRef.current.getURI();
            recordingRef.current = null;
            setIsRecording(false);
            if (uri) {
              setRecordingUri(uri);
              setStatusMessage("Recording paused because the app left the foreground.");
            }
          } catch {
            recordingRef.current = null;
            setIsRecording(false);
            setFormError("Recording was interrupted. Please try recording again.");
          }
        }
        await unloadSound();
      }
    });

    return () => {
      subscription.remove();
      clearTimer();
      unloadSound();
      if (recordingRef.current) {
        recordingRef.current.stopAndUnloadAsync().catch(() => {});
        recordingRef.current = null;
      }
    };
  }, []);

  const handleStartRecording = async () => {
    setFormError("");
    setStatusMessage("");
    setPermissionError("");

    try {
      await unloadSound();

      const permission = await Audio.requestPermissionsAsync();
      if (!permission.granted) {
        setPermissionError(
          "Microphone permission is required to record. Please allow access in device settings."
        );
        return;
      }

      // Never record in the background
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
      });

      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );

      recordingRef.current = recording;
      setRecordingUri(null);
      setDuration(0);
      setIsRecording(true);
      setStatusMessage("Recording in progress (local only, never uploaded)…");

      timerRef.current = setInterval(() => {
        setDuration((prev) => prev + 1);
      }, 1000);
    } catch {
      setPermissionError(
        "Unable to start microphone recording. Please check permissions and try again."
      );
      setIsRecording(false);
    }
  };

  const handleStopRecording = async () => {
    clearTimer();
    if (!recordingRef.current) {
      setIsRecording(false);
      return;
    }

    try {
      await recordingRef.current.stopAndUnloadAsync();
      const uri = recordingRef.current.getURI();
      recordingRef.current = null;
      setIsRecording(false);

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
      });

      if (!uri || duration <= 0) {
        setRecordingUri(null);
        setFormError("Recording is empty or missing. Please record at least 1 second.");
        return;
      }

      setRecordingUri(uri);
      setStatusMessage(
        `Recording stopped (${formatDuration(duration)}). Ready to preview, replace, delete, or save.`
      );
    } catch {
      recordingRef.current = null;
      setIsRecording(false);
      setFormError("Recording stopped unexpectedly. Please try again.");
    }
  };

  const handlePreview = async () => {
    setFormError("");
    if (!recordingUri) {
      setFormError("No recording file available to preview.");
      return;
    }

    try {
      if (isPreviewing && soundRef.current) {
        await unloadSound();
        setStatusMessage("Preview stopped.");
        return;
      }

      const { sound } = await Audio.Sound.createAsync(
        { uri: recordingUri },
        { shouldPlay: true },
        (playbackStatus) => {
          if (playbackStatus.didJustFinish) {
            unloadSound();
            setStatusMessage("Preview finished.");
          }
        }
      );

      soundRef.current = sound;
      setIsPreviewing(true);
      setStatusMessage("Previewing local recording…");
    } catch {
      setFormError("Could not play this recording. The file may be missing or unreadable.");
      await unloadSound();
    }
  };

  const handleDeleteRecording = async () => {
    await unloadSound();
    setRecordingUri(null);
    setDuration(0);
    setFormError("");
    setStatusMessage("Recording deleted. Tap Start to record a new one.");
  };

  const handleSave = async () => {
    setFormError("");
    setStatusMessage("");

    if (isRecording) {
      setFormError("Please stop the recording before saving.");
      return;
    }

    if (!recordingUri || duration <= 0) {
      setFormError("Cannot save an empty or missing recording. Please record audio first.");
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

    if (isEditing) {
      const result = await updateRecording({
        id: editingRecording.id,
        title: title.trim(),
        contentType,
        recordedByRole: contributorName.trim(),
        description: description.trim() || "A calm bedtime recording.",
        duration,
        // Keep existing audio URI unchanged unless the caregiver replaced it
        mediaUri: recordingUri,
      });

      if (!result.ok) {
        setFormError(result.error);
        return;
      }

      setStatusMessage("Recording updated.");
      navigation.goBack();
      return;
    }

    const result = await addRecording({
      ownerId: "caregiver-demo-1",
      childProfileId: "child-star-1",
      title: title.trim(),
      contentType,
      recordedByRole: contributorName.trim(),
      duration,
      mediaUri: recordingUri, // Saved locally only; never uploaded
      description: description.trim() || "A calm bedtime recording.",
      isFavorite: false,
    });

    if (!result.ok) {
      setFormError(result.error);
      return;
    }

    setStatusMessage("Recording saved locally.");
    navigation.goBack();
  };

  const handleCancel = async () => {
    clearTimer();
    await unloadSound();
    if (recordingRef.current) {
      await recordingRef.current.stopAndUnloadAsync().catch(() => {});
      recordingRef.current = null;
    }
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>
          {isEditing ? "Edit Recording" : "Add Recording"}
        </Text>
        <Text style={styles.subtitle}>
          {isEditing
            ? "Update details below. Your existing audio file stays unchanged unless you replace it."
            : "Saved locally in device document storage for your caregiver account. Local storage is not cloud backup."}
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
            {isRecording ? "RECORDING" : recordingUri ? "RECORDING READY" : "READY TO RECORD"}
          </Text>
          <Text
            style={styles.durationText}
            accessibilityLabel={`Recording duration ${formatDuration(duration)}`}
          >
            {formatDuration(duration)}
          </Text>

          <View style={styles.controlsRow}>
            <AppButton
              title={recordingUri && !isRecording ? "Replace" : "Start"}
              variant="primary"
              onPress={handleStartRecording}
              style={styles.controlBtn}
              accessibilityLabel={recordingUri ? "Replace recording" : "Start recording"}
            />
            <AppButton
              title="Stop"
              variant="outline"
              onPress={handleStopRecording}
              style={styles.controlBtn}
              accessibilityLabel="Stop recording"
            />
            <AppButton
              title={isPreviewing ? "Stop Preview" : "Preview"}
              variant="secondary"
              onPress={handlePreview}
              style={styles.controlBtn}
              accessibilityLabel={isPreviewing ? "Stop preview" : "Preview recording"}
            />
          </View>

          {recordingUri && !isRecording ? (
            <TouchableOpacity
              style={styles.deleteBtn}
              onPress={handleDeleteRecording}
              accessibilityRole="button"
              accessibilityLabel="Delete current recording before saving"
            >
              <Text style={styles.deleteBtnText}>Delete Recording</Text>
            </TouchableOpacity>
          ) : null}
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
            title={isEditing ? "Save Changes" : "Save Locally"}
            variant="primary"
            onPress={handleSave}
            accessibilityLabel={isEditing ? "Save recording changes" : "Save recording locally"}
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
  deleteBtn: {
    marginTop: spacing.base,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  deleteBtnText: {
    color: colors.danger,
    fontSize: typography.sm,
    fontWeight: "600",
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
