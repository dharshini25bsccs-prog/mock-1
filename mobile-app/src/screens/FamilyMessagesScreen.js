import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRecordings } from "../context/RecordingContext";
import { formatRecordingDuration } from "../utils/bedtimeUtils";
import { colors, spacing, radius, typography, shadows } from "../theme/bedtimeTheme";

function formatDate(isoString) {
  if (!isoString) return "Unknown date";
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return "Unknown date";
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getRelationship(role) {
  const lower = (role || "").toLowerCase();
  if (lower.includes("grand")) return "Grandparent";
  if (lower.includes("uncle")) return "Uncle";
  if (lower.includes("aunt")) return "Aunt";
  if (lower.includes("parent") || lower.includes("mom") || lower.includes("dad")) {
    return "Parent";
  }
  if (lower.includes("family")) return "Relative";
  return "Family Member";
}

export default function FamilyMessagesScreen({ navigation }) {
  const { recordings, toggleFavorite, deleteRecording } = useRecordings();
  const [nowPlaying, setNowPlaying] = useState(null);

  const { approvedFamilyMessages, parentRecordings } = useMemo(() => {
    const family = recordings.filter(
      (item) =>
        item.contentType === "message" &&
        !(item.recordedByRole || "").toLowerCase().includes("parent")
    );
    const parent = recordings.filter(
      (item) =>
        (item.recordedByRole || "").toLowerCase().includes("parent") ||
        (item.contentType !== "message" &&
          (item.recordedByRole || "").toLowerCase() === "caregiver")
    );
    return { approvedFamilyMessages: family, parentRecordings: parent };
  }, [recordings]);

  const handleRemove = (item) => {
    Alert.alert(
      "Remove family message?",
      `Remove "${item.title}" from this device?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            if (nowPlaying?.id === item.id) setNowPlaying(null);
            await deleteRecording(item.id);
          },
        },
      ]
    );
  };

  const renderMessageCard = (item, isApprovedFamily) => {
    const contributor = item.recordedByRole || "Family";
    const relationship = getRelationship(contributor);

    return (
      <View key={item.id} style={styles.card}>
        <View style={styles.topRow}>
          <View
            style={[
              styles.badge,
              {
                backgroundColor: isApprovedFamily
                  ? colors.tealSoft
                  : colors.lavenderSoft,
              },
            ]}
          >
            <Text
              style={[
                styles.badgeText,
                {
                  color: isApprovedFamily ? colors.teal300 : colors.lavender300,
                },
              ]}
            >
              {isApprovedFamily ? "APPROVED FAMILY MESSAGE" : "PARENT RECORDING"}
            </Text>
          </View>
        </View>

        <Text style={styles.cardTitle}>{item.title}</Text>
        <Text style={styles.metaText}>
          Contributor: {contributor} · Relationship: {relationship}
        </Text>
        <Text style={styles.metaText}>
          Date: {formatDate(item.createdAt)} · Duration:{" "}
          {formatRecordingDuration(item.duration)}
        </Text>

        {/* Actions separated cleanly below details */}
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={styles.playBtn}
            onPress={() => setNowPlaying(item)}
            accessibilityRole="button"
            accessibilityLabel={`Play ${item.title}`}
          >
            <Text style={styles.playBtnText}>▶ Play</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => toggleFavorite(item.id)}
            accessibilityRole="button"
            accessibilityLabel={
              item.isFavorite
                ? `Remove ${item.title} from favorites`
                : `Add ${item.title} to favorites`
            }
            accessibilityState={{ selected: Boolean(item.isFavorite) }}
          >
            <Text style={[styles.favText, item.isFavorite && styles.favActive]}>
              {item.isFavorite ? "★ Fav" : "☆ Fav"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionBtn, styles.removeBtn]}
            onPress={() => handleRemove(item)}
            accessibilityRole="button"
            accessibilityLabel={`Remove ${item.title}`}
          >
            <Text style={styles.removeText}>Remove</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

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

        <Text style={styles.title}>Family Messages</Text>
        <Text style={styles.subtitle}>
          Using local demo messages. Backend sharing can be connected when available.
        </Text>

        {nowPlaying ? (
          <View style={styles.nowPlaying} accessibilityLiveRegion="polite">
            <View style={styles.nowPlayingInfo}>
              <Text style={styles.nowPlayingLabel}>PLAYING</Text>
              <Text style={styles.nowPlayingTitle} numberOfLines={1}>
                {nowPlaying.title} · {formatRecordingDuration(nowPlaying.duration)}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => setNowPlaying(null)}
              accessibilityRole="button"
              accessibilityLabel="Stop playing"
            >
              <Text style={styles.stopText}>Stop</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {/* Section 1: Approved Family Messages */}
        <Text style={styles.sectionTitle}>
          Approved Family Messages ({approvedFamilyMessages.length})
        </Text>
        {approvedFamilyMessages.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>
              No approved family messages yet.
            </Text>
          </View>
        ) : (
          approvedFamilyMessages.map((item) => renderMessageCard(item, true))
        )}

        {/* Section 2: Parent Recordings (Kept Separate) */}
        <Text style={[styles.sectionTitle, { marginTop: spacing.lg }]}>
          Parent Recordings ({parentRecordings.length})
        </Text>
        {parentRecordings.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>No parent recordings yet.</Text>
          </View>
        ) : (
          parentRecordings.map((item) => renderMessageCard(item, false))
        )}
      </ScrollView>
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
  nowPlaying: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.tealSoft,
    borderWidth: 1,
    borderColor: "rgba(87, 186, 178, 0.35)",
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  nowPlayingInfo: { flex: 1, marginRight: spacing.sm },
  nowPlayingLabel: { color: colors.teal300, fontSize: 10, fontWeight: "600", letterSpacing: 0.6 },
  nowPlayingTitle: { color: colors.cream50, fontSize: typography.sm, fontWeight: "600" },
  stopText: { color: colors.cream100, fontSize: typography.xs, fontWeight: "600" },
  sectionTitle: { color: colors.cream50, fontSize: typography.base, fontWeight: "600", marginBottom: spacing.sm },
  card: {
    backgroundColor: colors.midnight800,
    borderWidth: 1,
    borderColor: colors.midnight600,
    borderRadius: radius.lg,
    padding: spacing.base,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  topRow: { marginBottom: spacing.sm },
  badge: { alignSelf: "flex-start", paddingHorizontal: spacing.sm + 2, paddingVertical: 4, borderRadius: radius.full },
  badgeText: { fontSize: 10, fontWeight: "600", letterSpacing: 0.6 },
  cardTitle: { color: colors.cream50, fontSize: typography.lg, fontWeight: "600", marginBottom: spacing.xs },
  metaText: { color: colors.cream300, fontSize: typography.xs, marginBottom: 3 },
  actionsRow: { flexDirection: "row", gap: spacing.sm, marginTop: spacing.base, paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.midnight600 },
  playBtn: { flex: 1, minHeight: 44, backgroundColor: colors.lavender400, borderRadius: radius.md, alignItems: "center", justifyContent: "center" },
  playBtnText: { color: colors.midnight950, fontSize: typography.xs, fontWeight: "600" },
  actionBtn: { flex: 1, minHeight: 44, backgroundColor: colors.midnight950, borderWidth: 1, borderColor: colors.midnight600, borderRadius: radius.md, alignItems: "center", justifyContent: "center" },
  favText: { color: colors.cream200, fontSize: typography.xs, fontWeight: "600" },
  favActive: { color: colors.teal300 },
  removeBtn: { borderColor: "rgba(217, 140, 150, 0.45)" },
  removeText: { color: colors.danger, fontSize: typography.xs, fontWeight: "600" },
  emptyBox: { backgroundColor: colors.midnight800, borderRadius: radius.md, padding: spacing.base, borderWidth: 1, borderColor: colors.midnight600 },
  emptyText: { color: colors.cream300, fontSize: typography.sm },
});
