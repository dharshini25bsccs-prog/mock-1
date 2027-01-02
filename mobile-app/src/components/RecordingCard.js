import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { formatDuration } from "../data/sampleContent";
import { colors, spacing, radius, typography, shadows } from "../theme/bedtimeTheme";

const TYPE_STYLES = {
  rhyme: { label: "Rhyme", bg: colors.lavenderSoft, color: colors.lavender300 },
  story: { label: "Story", bg: colors.tealSoft, color: colors.teal300 },
  lullaby: { label: "Lullaby", bg: "rgba(180, 167, 235, 0.18)", color: colors.lavender300 },
  message: { label: "Family Message", bg: "rgba(244, 239, 225, 0.12)", color: colors.cream100 },
};

function formatDate(isoString) {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function capitalize(str) {
  if (!str) return "Family";
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export default function RecordingCard({
  recording,
  onPlay,
  onToggleFavorite,
  onEdit,
  onDelete,
}) {
  const {
    title,
    contentType,
    recordedByRole,
    createdAt,
    duration,
    description,
    isFavorite,
  } = recording;

  const badge = TYPE_STYLES[contentType] || {
    label: capitalize(contentType),
    bg: colors.lavenderSoft,
    color: colors.lavender300,
  };
  const formattedDuration = formatDuration(duration);
  const formattedDate = formatDate(createdAt);
  const contributor = capitalize(recordedByRole);

  return (
    <View
      style={styles.card}
      accessibilityLabel={`${title}, ${badge.label} by ${contributor}, ${formattedDuration}`}
    >
      {/* Top Row: Type Badge & Favorite Status */}
      <View style={styles.topRow}>
        <View style={[styles.typeBadge, { backgroundColor: badge.bg }]}>
          <Text style={[styles.typeText, { color: badge.color }]}>
            {badge.label.toUpperCase()}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.favoriteBtn}
          onPress={() => onToggleFavorite && onToggleFavorite(recording)}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel={
            isFavorite
              ? `Remove ${title} from favorites`
              : `Add ${title} to favorites`
          }
          accessibilityState={{ selected: Boolean(isFavorite) }}
        >
          <Text style={[styles.favoriteText, isFavorite && styles.favoriteActive]}>
            {isFavorite ? "★ Favorite" : "☆ Favorite"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Title & Optional Description */}
      <Text style={styles.title}>{title}</Text>
      {description ? (
        <Text style={styles.description} numberOfLines={2}>
          {description}
        </Text>
      ) : null}

      {/* Meta Info: Contributor, Date, Duration */}
      <View style={styles.metaRow}>
        <Text style={styles.metaText}>By {contributor}</Text>
        <Text style={styles.metaDot}>•</Text>
        <Text style={styles.metaText}>{formattedDate}</Text>
        <Text style={styles.metaDot}>•</Text>
        <Text style={styles.durationText}>{formattedDuration}</Text>
      </View>

      {/* Play Control */}
      <TouchableOpacity
        style={styles.playBtn}
        activeOpacity={0.85}
        onPress={() => onPlay && onPlay(recording)}
        accessibilityRole="button"
        accessibilityLabel={`Play ${title}, duration ${formattedDuration}`}
      >
        <Text style={styles.playIcon}>▶</Text>
        <Text style={styles.playText}>Play Recording</Text>
      </TouchableOpacity>

      {/* Edit & Delete Controls */}
      {onEdit || onDelete ? (
        <View style={styles.manageRow}>
          {onEdit ? (
            <TouchableOpacity
              style={styles.manageBtn}
              onPress={() => onEdit(recording)}
              accessibilityRole="button"
              accessibilityLabel={`Edit ${title}`}
            >
              <Text style={styles.editText}>Edit</Text>
            </TouchableOpacity>
          ) : null}
          {onDelete ? (
            <TouchableOpacity
              style={[styles.manageBtn, styles.deleteManageBtn]}
              onPress={() => onDelete(recording)}
              accessibilityRole="button"
              accessibilityLabel={`Delete ${title}`}
            >
              <Text style={styles.deleteText}>Delete</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.midnight800,
    borderWidth: 1,
    borderColor: colors.midnight600,
    borderRadius: radius.lg,
    padding: spacing.base,
    marginBottom: spacing.base,
    ...shadows.sm,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  typeBadge: {
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  typeText: {
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 0.6,
  },
  favoriteBtn: {
    minHeight: 44,
    minWidth: 44,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.sm,
    borderRadius: radius.sm,
  },
  favoriteText: {
    fontSize: typography.xs,
    color: colors.cream300,
    fontWeight: "500",
  },
  favoriteActive: {
    color: colors.teal300,
    fontWeight: "600",
  },
  title: {
    color: colors.cream50,
    fontSize: typography.lg,
    fontWeight: "600",
    marginBottom: spacing.xs,
  },
  description: {
    color: colors.cream200,
    fontSize: typography.sm,
    lineHeight: 20,
    marginBottom: spacing.md,
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    marginBottom: spacing.base,
    gap: 6,
  },
  metaText: {
    color: colors.cream300,
    fontSize: typography.xs,
  },
  metaDot: {
    color: colors.midnight600,
    fontSize: typography.xs,
  },
  durationText: {
    color: colors.lavender300,
    fontSize: typography.xs,
    fontWeight: "600",
  },
  playBtn: {
    minHeight: 44,
    backgroundColor: colors.lavender400,
    borderRadius: radius.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.base,
  },
  playIcon: {
    color: colors.midnight950,
    fontSize: typography.xs,
  },
  playText: {
    color: colors.midnight950,
    fontSize: typography.sm,
    fontWeight: "600",
  },
  manageRow: {
    flexDirection: "row",
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  manageBtn: {
    flex: 1,
    minHeight: 44,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.midnight600,
    backgroundColor: colors.midnight900,
    alignItems: "center",
    justifyContent: "center",
  },
  deleteManageBtn: {
    borderColor: "rgba(217, 140, 150, 0.45)",
  },
  editText: {
    color: colors.teal300,
    fontSize: typography.sm,
    fontWeight: "600",
  },
  deleteText: {
    color: colors.danger,
    fontSize: typography.sm,
    fontWeight: "600",
  },
});
