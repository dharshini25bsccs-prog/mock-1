import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import RecordingCard from "../components/RecordingCard";
import { SAMPLE_RECORDINGS, formatDuration } from "../data/sampleContent";
import { colors, spacing, radius, typography, shadows } from "../theme/bedtimeTheme";

const FAVORITES_KEY = "@rhymetime_favorites";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "rhyme", label: "Rhymes" },
  { key: "story", label: "Stories" },
  { key: "lullaby", label: "Lullabies" },
  { key: "message", label: "Family Messages" },
  { key: "favorites", label: "Favorites" },
];

const SORT_OPTIONS = [
  { key: "newest", label: "Newest" },
  { key: "shortest", label: "Shortest" },
  { key: "longest", label: "Longest" },
];

export default function LibraryScreen({ navigation }) {
  const [recordings, setRecordings] = useState(SAMPLE_RECORDINGS);
  const [activeFilter, setActiveFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [nowPlaying, setNowPlaying] = useState(null);

  useEffect(() => {
    const loadFavorites = async () => {
      try {
        const raw = await AsyncStorage.getItem(FAVORITES_KEY);
        if (!raw) return;
        const favIds = JSON.parse(raw);
        if (!Array.isArray(favIds)) return;
        setRecordings((prev) =>
          prev.map((item) => ({ ...item, isFavorite: favIds.includes(item.id) }))
        );
      } catch {
        // Ignore read error in prototype
      }
    };
    loadFavorites();
  }, []);

  const filteredRecordings = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = recordings.filter((item) => {
      if (activeFilter === "favorites" && !item.isFavorite) return false;
      if (
        activeFilter !== "all" &&
        activeFilter !== "favorites" &&
        item.contentType !== activeFilter
      ) {
        return false;
      }

      if (!query) return true;
      return (
        item.title.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.recordedByRole.toLowerCase().includes(query)
      );
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "shortest") return a.duration - b.duration;
      if (sortBy === "longest") return b.duration - a.duration;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [recordings, activeFilter, searchQuery, sortBy]);

  const handleToggleFavorite = async (target) => {
    const updated = recordings.map((item) =>
      item.id === target.id ? { ...item, isFavorite: !item.isFavorite } : item
    );
    setRecordings(updated);

    try {
      const favIds = updated.filter((i) => i.isFavorite).map((i) => i.id);
      await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(favIds));
    } catch {
      // Non-blocking in prototype
    }
  };

  const handleCycleSort = () => {
    const currentIndex = SORT_OPTIONS.findIndex((o) => o.key === sortBy);
    const nextIndex = (currentIndex + 1) % SORT_OPTIONS.length;
    setSortBy(SORT_OPTIONS[nextIndex].key);
  };

  const handleResetFilters = () => {
    setActiveFilter("all");
    setSearchQuery("");
    setSortBy("newest");
  };

  const currentSortLabel = SORT_OPTIONS.find((o) => o.key === sortBy)?.label || "Newest";

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="Go back to Home"
        >
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <View style={styles.titleRow}>
          <Text style={styles.title}>Recording Library</Text>
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => navigation.navigate("AddRecording")}
            accessibilityRole="button"
            accessibilityLabel="Add a new recording"
          >
            <Text style={styles.addBtnText}>+ Add Recording</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.subtitle}>
          Saved bedtime rhymes, stories, lullabies, and family messages.
        </Text>

        {/* Search Input */}
        <TextInput
          style={styles.searchInput}
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search by title, note, or contributor…"
          placeholderTextColor={colors.cream300}
          accessibilityLabel="Search recordings"
          returnKeyType="search"
          clearButtonMode="while-editing"
        />
      </View>

      {/* Filter Chips */}
      <View style={styles.filterBar}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={FILTERS}
          keyExtractor={(item) => item.key}
          contentContainerStyle={styles.filterList}
          renderItem={({ item }) => {
            const isSelected = activeFilter === item.key;
            return (
              <TouchableOpacity
                style={[styles.chip, isSelected && styles.chipActive]}
                onPress={() => setActiveFilter(item.key)}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
              >
                <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>

      {/* Count & Sort Row */}
      <View style={styles.metaBar}>
        <Text style={styles.countText}>
          Showing {filteredRecordings.length} of {recordings.length} recordings
        </Text>
        <TouchableOpacity
          style={styles.sortBtn}
          onPress={handleCycleSort}
          accessibilityRole="button"
          accessibilityLabel={`Sort recordings, currently ${currentSortLabel}`}
        >
          <Text style={styles.sortText}>Sort: {currentSortLabel}</Text>
        </TouchableOpacity>
      </View>

      {nowPlaying ? (
        <View style={styles.nowPlaying} accessibilityLiveRegion="polite">
          <View style={styles.nowPlayingText}>
            <Text style={styles.nowPlayingLabel}>PLAYING</Text>
            <Text style={styles.nowPlayingTitle} numberOfLines={1}>
              {nowPlaying.title} · {formatDuration(nowPlaying.duration)}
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

      <FlatList
        data={filteredRecordings}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <RecordingCard
            recording={item}
            onPlay={setNowPlaying}
            onToggleFavorite={handleToggleFavorite}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No recordings match</Text>
            <Text style={styles.emptyText}>
              Try clearing your search or choosing another category.
            </Text>
            <TouchableOpacity
              style={styles.resetBtn}
              onPress={handleResetFilters}
              accessibilityRole="button"
              accessibilityLabel="Reset filters"
            >
              <Text style={styles.resetText}>Reset Filters</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.midnight900,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.base,
    paddingBottom: spacing.xs,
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
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  addBtn: {
    backgroundColor: colors.teal400,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    minHeight: 36,
    justifyContent: "center",
  },
  addBtnText: {
    color: colors.midnight950,
    fontSize: typography.xs,
    fontWeight: "600",
  },
  title: {
    color: colors.cream50,
    fontSize: typography.xxl,
    fontWeight: "600",
  },
  subtitle: {
    color: colors.cream300,
    fontSize: typography.sm,
    marginBottom: spacing.md,
  },
  searchInput: {
    minHeight: 44,
    backgroundColor: colors.midnight950,
    borderWidth: 1,
    borderColor: colors.midnight600,
    borderRadius: radius.md,
    paddingHorizontal: spacing.base,
    color: colors.cream50,
    fontSize: typography.sm,
  },
  filterBar: {
    paddingVertical: spacing.sm,
  },
  filterList: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  chip: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.midnight800,
    borderWidth: 1,
    borderColor: colors.midnight600,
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
  metaBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.sm,
  },
  countText: {
    color: colors.cream300,
    fontSize: typography.xs,
  },
  sortBtn: {
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
    backgroundColor: colors.midnight800,
    borderWidth: 1,
    borderColor: colors.midnight600,
  },
  sortText: {
    color: colors.teal300,
    fontSize: typography.xs,
    fontWeight: "600",
  },
  nowPlaying: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginHorizontal: spacing.lg,
    marginBottom: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.tealSoft,
    borderWidth: 1,
    borderColor: "rgba(87, 186, 178, 0.35)",
    ...shadows.sm,
  },
  nowPlayingText: {
    flex: 1,
    marginRight: spacing.md,
  },
  nowPlayingLabel: {
    color: colors.teal300,
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 0.6,
  },
  nowPlayingTitle: {
    color: colors.cream50,
    fontSize: typography.sm,
    fontWeight: "600",
  },
  stopText: {
    color: colors.cream100,
    fontSize: typography.xs,
    fontWeight: "600",
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  listContent: {
    padding: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xxl,
  },
  emptyState: {
    paddingVertical: spacing.xl,
    alignItems: "center",
  },
  emptyTitle: {
    color: colors.cream50,
    fontSize: typography.base,
    fontWeight: "600",
    marginBottom: spacing.xs,
  },
  emptyText: {
    color: colors.cream300,
    fontSize: typography.sm,
    textAlign: "center",
    marginBottom: spacing.base,
  },
  resetBtn: {
    backgroundColor: colors.lavenderSoft,
    borderWidth: 1,
    borderColor: colors.lavender400,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  resetText: {
    color: colors.lavender300,
    fontSize: typography.sm,
    fontWeight: "600",
  },
});
