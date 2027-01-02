import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Audio } from "expo-av";
import AppButton from "../components/AppButton";
import { useRecordings } from "../context/RecordingContext";
import {
  buildBedtimeQueue,
  formatRecordingDuration,
  getNextQueueItem,
} from "../utils/bedtimeUtils";
import { colors, spacing, radius, typography, shadows } from "../theme/bedtimeTheme";

const DIM_LEVELS = [
  { key: 0, label: "Off", opacity: 0 },
  { key: 1, label: "Soft", opacity: 0.2 },
  { key: 2, label: "Calm", opacity: 0.38 },
  { key: 3, label: "Night", opacity: 0.56 },
];

export default function BedtimeRoutineScreen({ navigation }) {
  const { recordings } = useRecordings();

  const selectableRecordings = useMemo(
    () =>
      recordings.filter((item) =>
        ["lullaby", "story", "message", "rhyme"].includes(item.contentType)
      ),
    [recordings]
  );

  const [queue, setQueue] = useState(() =>
    buildBedtimeQueue(recordings, { prioritizeFavorites: true })
  );
  const [currentItem, setCurrentItem] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [positionSec, setPositionSec] = useState(0);
  const [playbackError, setPlaybackError] = useState("");
  const [dimLevel, setDimLevel] = useState(0);

  const soundRef = useRef(null);
  const simTimerRef = useRef(null);

  const clearSimTimer = () => {
    if (simTimerRef.current) {
      clearInterval(simTimerRef.current);
      simTimerRef.current = null;
    }
  };

  const unloadSound = async () => {
    clearSimTimer();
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

  useEffect(() => {
    return () => {
      unloadSound();
    };
  }, []);

  const toggleInQueue = (recording) => {
    setQueue((prev) => {
      const exists = prev.some((item) => item.id === recording.id);
      if (exists) {
        return prev.filter((item) => item.id !== recording.id);
      }
      return [...prev, recording];
    });
  };

  const moveQueueItem = (index, direction) => {
    setQueue((prev) => {
      const nextIndex = index + direction;
      if (nextIndex < 0 || nextIndex >= prev.length) return prev;
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[nextIndex];
      copy[nextIndex] = temp;
      return copy;
    });
  };

  const playItem = async (item) => {
    setPlaybackError("");
    await unloadSound();

    if (!item) {
      setCurrentItem(null);
      setIsPlaying(false);
      setIsPaused(false);
      setPositionSec(0);
      return;
    }

    setCurrentItem(item);
    setPositionSec(0);
    setIsPaused(false);

    // Sample prototype recordings simulate calm playback progress
    if (!item.mediaUri || item.mediaUri.startsWith("sample://")) {
      setIsPlaying(true);
      simTimerRef.current = setInterval(() => {
        setPositionSec((prev) => {
          const total = Math.max(1, item.duration || 30);
          if (prev + 1 >= total) {
            clearSimTimer();
            const next = getNextQueueItem(queue, item.id);
            if (next) {
              playItem(next);
            } else {
              setIsPlaying(false);
              setIsPaused(false);
            }
            return total;
          }
          return prev + 1;
        });
      }, 1000);
      return;
    }

    try {
      const { sound } = await Audio.Sound.createAsync(
        { uri: item.mediaUri },
        { shouldPlay: true },
        (status) => {
          if (!status.isLoaded) return;
          setPositionSec(Math.floor((status.positionMillis || 0) / 1000));
          if (status.didJustFinish) {
            const next = getNextQueueItem(queue, item.id);
            if (next) {
              playItem(next);
            } else {
              setIsPlaying(false);
              setIsPaused(false);
            }
          }
        }
      );
      soundRef.current = sound;
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
      setIsPaused(false);
      setPlaybackError(
        `Could not play "${item.title}". The audio file may be missing or unreadable.`
      );
    }
  };

  const handlePlayPauseResume = async () => {
    setPlaybackError("");

    if (!currentItem) {
      if (queue.length === 0) {
        setPlaybackError("Your bedtime queue is empty. Select at least one recording.");
        return;
      }
      await playItem(queue[0]);
      return;
    }

    if (isPlaying && !isPaused) {
      // Pause
      setIsPaused(true);
      setIsPlaying(false);
      clearSimTimer();
      if (soundRef.current) {
        try {
          await soundRef.current.pauseAsync();
        } catch {
          setPlaybackError("Unable to pause playback.");
        }
      }
    } else {
      // Resume
      setIsPaused(false);
      setIsPlaying(true);
      if (soundRef.current) {
        try {
          await soundRef.current.playAsync();
        } catch {
          setPlaybackError("Unable to resume playback.");
        }
      } else {
        simTimerRef.current = setInterval(() => {
          setPositionSec((prev) => {
            const total = Math.max(1, currentItem.duration || 30);
            if (prev + 1 >= total) {
              clearSimTimer();
              setIsPlaying(false);
              setIsPaused(false);
              return total;
            }
            return prev + 1;
          });
        }, 1000);
      }
    }
  };

  const handleNext = async () => {
    if (queue.length === 0) {
      setPlaybackError("Your bedtime queue is empty.");
      return;
    }
    const next = getNextQueueItem(queue, currentItem?.id);
    if (next) {
      await playItem(next);
    } else {
      await handleStop();
    }
  };

  const handleStop = async () => {
    await unloadSound();
    setIsPlaying(false);
    setIsPaused(false);
    setPositionSec(0);
    setCurrentItem(null);
  };

  const totalDuration = Math.max(1, currentItem?.duration || 1);
  const progressPercent = currentItem
    ? Math.min(100, Math.round((positionSec / totalDuration) * 100))
    : 0;
  const activeDimOpacity = DIM_LEVELS[dimLevel]?.opacity || 0;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="Go back to Home"
        >
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Bedtime Routine</Text>
        <Text style={styles.subtitle}>
          Select lullabies, stories, and approved family messages for tonight's queue.
        </Text>

        {/* Now Playing Panel */}
        <View style={styles.playerCard}>
          <Text style={styles.playerLabel}>
            {isPlaying ? "PLAYING" : isPaused ? "PAUSED" : "READY"}
          </Text>
          <Text style={styles.playerTitle}>
            {currentItem ? currentItem.title : "No recording playing"}
          </Text>
          <Text style={styles.playerContributor}>
            {currentItem
              ? `By ${currentItem.recordedByRole}`
              : "Tap Play to begin your bedtime routine"}
          </Text>

          {/* Progress Bar */}
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${progressPercent}%` }]} />
          </View>
          <View style={styles.timeRow}>
            <Text style={styles.timeText}>{formatRecordingDuration(positionSec)}</Text>
            <Text style={styles.timeText}>
              {formatRecordingDuration(currentItem?.duration || 0)}
            </Text>
          </View>

          {playbackError ? (
            <Text style={styles.errorText} accessibilityLiveRegion="polite">
              {playbackError}
            </Text>
          ) : null}

          <View style={styles.controlsRow}>
            <AppButton
              title={isPlaying ? "Pause" : isPaused ? "Resume" : "Play"}
              variant="primary"
              onPress={handlePlayPauseResume}
              style={styles.controlBtn}
            />
            <AppButton
              title="Next"
              variant="secondary"
              onPress={handleNext}
              style={styles.controlBtn}
            />
            <AppButton
              title="Stop"
              variant="outline"
              onPress={handleStop}
              style={styles.controlBtn}
            />
          </View>
        </View>

        {/* Gradual Visual Dimming */}
        <View style={styles.dimCard}>
          <Text style={styles.sectionTitle}>Gradual Dimming</Text>
          <View style={styles.dimRow}>
            {DIM_LEVELS.map((level) => {
              const selected = dimLevel === level.key;
              return (
                <TouchableOpacity
                  key={level.key}
                  style={[styles.dimChip, selected && styles.dimChipActive]}
                  onPress={() => setDimLevel(level.key)}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  accessibilityLabel={`Set dimming to ${level.label}`}
                >
                  <Text style={[styles.dimChipText, selected && styles.dimChipTextActive]}>
                    {level.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Editable Ordered Queue */}
        <Text style={styles.sectionTitle}>Tonight's Queue ({queue.length})</Text>
        {queue.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>
              Queue is empty. Select recordings below to build your routine.
            </Text>
          </View>
        ) : (
          queue.map((item, index) => (
            <View
              key={item.id}
              style={[
                styles.queueItem,
                currentItem?.id === item.id && styles.queueItemActive,
              ]}
            >
              <View style={styles.queueInfo}>
                <Text style={styles.queueTitle} numberOfLines={1}>
                  {index + 1}. {item.title}
                </Text>
                <Text style={styles.queueMeta}>
                  {item.contentType} · {item.recordedByRole} ·{" "}
                  {formatRecordingDuration(item.duration)}
                </Text>
              </View>
              <View style={styles.queueActions}>
                <TouchableOpacity
                  style={styles.queueBtn}
                  onPress={() => moveQueueItem(index, -1)}
                  accessibilityRole="button"
                  accessibilityLabel={`Move ${item.title} up`}
                >
                  <Text style={styles.queueBtnText}>↑</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.queueBtn}
                  onPress={() => moveQueueItem(index, 1)}
                  accessibilityRole="button"
                  accessibilityLabel={`Move ${item.title} down`}
                >
                  <Text style={styles.queueBtnText}>↓</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.queueBtn}
                  onPress={() => toggleInQueue(item)}
                  accessibilityRole="button"
                  accessibilityLabel={`Remove ${item.title} from queue`}
                >
                  <Text style={styles.removeText}>✕</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}

        {/* Selector List */}
        <Text style={[styles.sectionTitle, { marginTop: spacing.lg }]}>
          Select Lullabies, Stories &amp; Family Messages
        </Text>
        {selectableRecordings.map((item) => {
          const inQueue = queue.some((q) => q.id === item.id);
          return (
            <TouchableOpacity
              key={item.id}
              style={[styles.selectRow, inQueue && styles.selectRowActive]}
              onPress={() => toggleInQueue(item)}
              accessibilityRole="button"
              accessibilityState={{ selected: inQueue }}
            >
              <View style={styles.queueInfo}>
                <Text style={styles.queueTitle}>{item.title}</Text>
                <Text style={styles.queueMeta}>
                  {item.contentType} · {item.recordedByRole} ·{" "}
                  {formatRecordingDuration(item.duration)}
                </Text>
              </View>
              <Text style={[styles.selectBadge, inQueue && styles.selectBadgeActive]}>
                {inQueue ? "Added" : "+ Add"}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Non-blocking Gradual Visual Dimming Overlay */}
      {activeDimOpacity > 0 ? (
        <View
          pointerEvents="none"
          style={[styles.dimOverlay, { backgroundColor: `rgba(5, 8, 18, ${activeDimOpacity})` }]}
        />
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.midnight900 },
  scrollContent: { padding: spacing.lg, paddingBottom: spacing.xxl },
  backBtn: { alignSelf: "flex-start", paddingVertical: spacing.xs, marginBottom: spacing.sm },
  backText: { color: colors.teal300, fontSize: typography.sm, fontWeight: "600" },
  title: { color: colors.cream50, fontSize: typography.xxl, fontWeight: "600", marginBottom: spacing.xs },
  subtitle: { color: colors.cream300, fontSize: typography.sm, marginBottom: spacing.lg },
  playerCard: {
    backgroundColor: colors.midnight800,
    borderWidth: 1,
    borderColor: colors.midnight600,
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...shadows.md,
  },
  playerLabel: { color: colors.teal300, fontSize: typography.xs, fontWeight: "600", letterSpacing: 0.8, marginBottom: spacing.xs },
  playerTitle: { color: colors.cream50, fontSize: typography.xl, fontWeight: "600", marginBottom: 2 },
  playerContributor: { color: colors.cream300, fontSize: typography.sm, marginBottom: spacing.base },
  progressTrack: { height: 6, borderRadius: radius.full, backgroundColor: colors.midnight950, overflow: "hidden", marginBottom: spacing.xs },
  progressFill: { height: "100%", backgroundColor: colors.lavender400, borderRadius: radius.full },
  timeRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: spacing.base },
  timeText: { color: colors.cream300, fontSize: typography.xs },
  errorText: { color: colors.danger, fontSize: typography.sm, marginBottom: spacing.sm },
  controlsRow: { flexDirection: "row", gap: spacing.sm },
  controlBtn: { flex: 1, paddingHorizontal: spacing.sm },
  dimCard: {
    backgroundColor: colors.midnight800,
    borderWidth: 1,
    borderColor: colors.midnight600,
    borderRadius: radius.lg,
    padding: spacing.base,
    marginBottom: spacing.lg,
  },
  dimRow: { flexDirection: "row", gap: spacing.sm },
  dimChip: {
    flex: 1,
    minHeight: 40,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.midnight600,
    backgroundColor: colors.midnight950,
    alignItems: "center",
    justifyContent: "center",
  },
  dimChipActive: { backgroundColor: colors.lavenderSoft, borderColor: colors.lavender400 },
  dimChipText: { color: colors.cream200, fontSize: typography.xs, fontWeight: "500" },
  dimChipTextActive: { color: colors.lavender300, fontWeight: "600" },
  sectionTitle: { color: colors.cream50, fontSize: typography.base, fontWeight: "600", marginBottom: spacing.sm },
  emptyBox: {
    backgroundColor: colors.midnight800,
    borderRadius: radius.md,
    padding: spacing.base,
    borderWidth: 1,
    borderColor: colors.midnight600,
  },
  emptyText: { color: colors.cream300, fontSize: typography.sm },
  queueItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.midnight800,
    borderWidth: 1,
    borderColor: colors.midnight600,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  queueItemActive: { borderColor: colors.lavender400, backgroundColor: colors.midnight700 },
  queueInfo: { flex: 1, marginRight: spacing.sm },
  queueTitle: { color: colors.cream50, fontSize: typography.sm, fontWeight: "600" },
  queueMeta: { color: colors.cream300, fontSize: typography.xs, marginTop: 2 },
  queueActions: { flexDirection: "row", gap: 6 },
  queueBtn: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    backgroundColor: colors.midnight950,
    alignItems: "center",
    justifyContent: "center",
  },
  queueBtnText: { color: colors.cream100, fontSize: typography.sm, fontWeight: "600" },
  removeText: { color: colors.danger, fontSize: typography.xs, fontWeight: "600" },
  selectRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.midnight800,
    borderWidth: 1,
    borderColor: colors.midnight600,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  selectRowActive: { borderColor: colors.teal400 },
  selectBadge: { color: colors.teal300, fontSize: typography.xs, fontWeight: "600" },
  selectBadgeActive: { color: colors.lavender300 },
  dimOverlay: { ...StyleSheet.absoluteFillObject },
});
