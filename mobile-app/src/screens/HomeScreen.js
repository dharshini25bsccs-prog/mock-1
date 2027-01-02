import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  Alert,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import AppButton from "../components/AppButton";
import AppTextInput from "../components/AppTextInput";
import { useAuth } from "../context/AuthContext";
import { colors, spacing, radius, typography, shadows } from "../theme/bedtimeTheme";

const CHILD_PROFILE_KEY = "@rhymetime_child_profile";

const FEATURE_CARDS = [
  {
    id: "recordings",
    title: "My Recordings",
    subtitle: "Listen to your saved bedtime rhymes and voice notes.",
    accent: colors.lavender300,
    badgeBg: colors.lavenderSoft,
    tag: "AUDIO",
  },
  {
    id: "routine",
    title: "Bedtime Routine",
    subtitle: "Gentle evening steps to help wind down peacefully.",
    accent: colors.teal300,
    badgeBg: colors.tealSoft,
    tag: "ROUTINE",
  },
  {
    id: "message",
    title: "Family Message",
    subtitle: "Play a warm goodnight note from loved ones.",
    accent: colors.cream100,
    badgeBg: "rgba(244, 239, 225, 0.12)",
    tag: "FAMILY",
  },
  {
    id: "timer",
    title: "Sleep Timer",
    subtitle: "Fade out audio softly after 15, 30, or 45 minutes.",
    accent: colors.lavender300,
    badgeBg: colors.lavenderSoft,
    tag: "TIMER",
  },
];

function getFormattedDate() {
  return new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function HomeScreen({ navigation }) {
  const { user, logout } = useAuth();
  const [childNickname, setChildNickname] = useState("Little Star");
  const [draftNickname, setDraftNickname] = useState("Little Star");
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  useEffect(() => {
    const loadChildProfile = async () => {
      try {
        const stored = await AsyncStorage.getItem(CHILD_PROFILE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed?.nickname) {
            setChildNickname(parsed.nickname);
            setDraftNickname(parsed.nickname);
          }
        }
      } catch {
        // Keep default nickname on read failure
      }
    };
    loadChildProfile();
  }, []);

  const handleSaveNickname = async () => {
    const cleaned = draftNickname.trim() || "Little Star";
    setChildNickname(cleaned);
    setDraftNickname(cleaned);
    setSettingsVisible(false);
    setStatusMessage(`Child profile updated for ${cleaned}.`);
    try {
      await AsyncStorage.setItem(CHILD_PROFILE_KEY, JSON.stringify({ nickname: cleaned }));
    } catch {
      // Non-blocking in prototype
    }
  };

  const handleStartBedtime = () => {
    if (navigation) {
      navigation.navigate("BedtimeRoutine");
      return;
    }
    setStatusMessage(`Starting calm bedtime mode for ${childNickname}…`);
  };

  const handleCardPress = (card) => {
    if (card.id === "recordings" && navigation) {
      navigation.navigate("Library");
      return;
    }
    if (card.id === "routine" && navigation) {
      navigation.navigate("BedtimeRoutine");
      return;
    }
    if (card.id === "message" && navigation) {
      navigation.navigate("FamilyMessages");
      return;
    }
    if (card.id === "timer" && navigation) {
      navigation.navigate("SleepTimer");
      return;
    }
    setStatusMessage(`Opening ${card.title} for ${childNickname}…`);
  };

  const confirmLogout = () => {
    Alert.alert(
      "Log out of RhymeTime?",
      "You can sign back in anytime to access your saved bedtime routine.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Log out", style: "destructive", onPress: logout },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header: Greeting, Date & Child Profile */}
        <View style={styles.headerRow}>
          <View style={styles.headerText}>
            <Text style={styles.dateText}>{getFormattedDate()}</Text>
            <Text style={styles.greeting}>
              {getGreeting()}, {user?.name || "Caregiver"}
            </Text>
            <Text style={styles.childTag}>
              Bedtime profile: <Text style={styles.childName}>{childNickname}</Text>
            </Text>
          </View>

          <TouchableOpacity
            style={styles.settingsBtn}
            onPress={() => {
              setDraftNickname(childNickname);
              setSettingsVisible(true);
            }}
            accessibilityRole="button"
            accessibilityLabel="Open caregiver settings"
          >
            <Text style={styles.settingsBtnText}>Settings</Text>
          </TouchableOpacity>
        </View>

        {/* Hero Start Bedtime Card */}
        <View style={styles.heroCard}>
          <Text style={styles.heroBadge}>READY FOR REST</Text>
          <Text style={styles.heroTitle}>Start {childNickname}'s bedtime</Text>
          <Text style={styles.heroSubtitle}>
            Dim the mood with gentle rhymes, soft melodies, and a quiet routine.
          </Text>
          <AppButton
            title="Start Bedtime"
            variant="primary"
            onPress={handleStartBedtime}
            accessibilityLabel="Start bedtime routine"
          />
        </View>

        {statusMessage ? (
          <View style={styles.statusBanner} accessibilityLiveRegion="polite">
            <Text style={styles.statusText}>{statusMessage}</Text>
          </View>
        ) : null}

        {/* 4 Feature Cards Grid */}
        <Text style={styles.sectionTitle}>Tonight's Shelf</Text>
        <View style={styles.grid}>
          {FEATURE_CARDS.map((card) => (
            <TouchableOpacity
              key={card.id}
              style={styles.featureCard}
              activeOpacity={0.85}
              onPress={() => handleCardPress(card)}
              accessibilityRole="button"
              accessibilityLabel={`${card.title}. ${card.subtitle}`}
            >
              <View style={[styles.cardTag, { backgroundColor: card.badgeBg }]}>
                <Text style={[styles.cardTagText, { color: card.accent }]}>
                  {card.tag}
                </Text>
              </View>
              <Text style={styles.cardTitle}>{card.title}</Text>
              <Text style={styles.cardSubtitle}>{card.subtitle}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Caregiver Footer Actions */}
        <View style={styles.footerCard}>
          <Text style={styles.footerTitle}>Caregiver Account</Text>
          <Text style={styles.footerEmail}>{user?.email}</Text>
          <View style={styles.footerActions}>
            <AppButton
              title="Caregiver Settings"
              variant="secondary"
              onPress={() => {
                setDraftNickname(childNickname);
                setSettingsVisible(true);
              }}
            />
            <AppButton
              title="Logout"
              variant="outline"
              onPress={confirmLogout}
              accessibilityLabel="Logout with confirmation"
            />
          </View>
        </View>
      </ScrollView>

      {/* Caregiver Settings Modal (Manage Child Nickname) */}
      <Modal
        visible={settingsVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setSettingsVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Caregiver Settings</Text>
            <Text style={styles.modalSubtitle}>
              Parent-managed child profile nickname used for bedtime greetings.
            </Text>

            <AppTextInput
              label="Child nickname"
              value={draftNickname}
              onChangeText={setDraftNickname}
              placeholder="e.g. Little Star"
              autoCapitalize="words"
            />

            <View style={styles.modalActions}>
              <AppButton
                title="Save Profile"
                variant="primary"
                onPress={handleSaveNickname}
              />
              <AppButton
                title="Cancel"
                variant="outline"
                onPress={() => setSettingsVisible(false)}
              />
            </View>
          </View>
        </View>
      </Modal>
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
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: spacing.lg,
    gap: spacing.md,
  },
  headerText: {
    flex: 1,
  },
  dateText: {
    color: colors.teal300,
    fontSize: typography.xs,
    fontWeight: "600",
    letterSpacing: 0.6,
    textTransform: "uppercase",
    marginBottom: spacing.xs,
  },
  greeting: {
    color: colors.cream50,
    fontSize: typography.xxl,
    fontWeight: "600",
    marginBottom: spacing.xs,
  },
  childTag: {
    color: colors.cream300,
    fontSize: typography.sm,
  },
  childName: {
    color: colors.lavender300,
    fontWeight: "600",
  },
  settingsBtn: {
    backgroundColor: colors.midnight800,
    borderWidth: 1,
    borderColor: colors.midnight600,
    borderRadius: radius.full,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
  },
  settingsBtnText: {
    color: colors.cream100,
    fontSize: typography.xs,
    fontWeight: "600",
  },
  heroCard: {
    backgroundColor: colors.midnight800,
    borderWidth: 1,
    borderColor: colors.midnight600,
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...shadows.md,
  },
  heroBadge: {
    color: colors.lavender300,
    fontSize: typography.xs,
    fontWeight: "600",
    letterSpacing: 0.8,
    marginBottom: spacing.sm,
  },
  heroTitle: {
    color: colors.cream50,
    fontSize: typography.xl,
    fontWeight: "600",
    marginBottom: spacing.xs,
  },
  heroSubtitle: {
    color: colors.cream200,
    fontSize: typography.sm,
    lineHeight: 22,
    marginBottom: spacing.base,
  },
  statusBanner: {
    backgroundColor: colors.tealSoft,
    borderWidth: 1,
    borderColor: "rgba(87, 186, 178, 0.35)",
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  statusText: {
    color: colors.teal300,
    fontSize: typography.sm,
  },
  sectionTitle: {
    color: colors.cream50,
    fontSize: typography.lg,
    fontWeight: "600",
    marginBottom: spacing.md,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  featureCard: {
    width: "47.5%",
    backgroundColor: colors.midnight800,
    borderWidth: 1,
    borderColor: colors.midnight600,
    borderRadius: radius.lg,
    padding: spacing.base,
    ...shadows.sm,
  },
  cardTag: {
    alignSelf: "flex-start",
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.full,
    marginBottom: spacing.sm,
  },
  cardTagText: {
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 0.6,
  },
  cardTitle: {
    color: colors.cream50,
    fontSize: typography.base,
    fontWeight: "600",
    marginBottom: spacing.xs,
  },
  cardSubtitle: {
    color: colors.cream300,
    fontSize: typography.xs,
    lineHeight: 18,
  },
  footerCard: {
    backgroundColor: colors.midnight800,
    borderWidth: 1,
    borderColor: colors.midnight600,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  footerTitle: {
    color: colors.cream50,
    fontSize: typography.base,
    fontWeight: "600",
    marginBottom: 2,
  },
  footerEmail: {
    color: colors.cream300,
    fontSize: typography.sm,
    marginBottom: spacing.base,
  },
  footerActions: {
    gap: spacing.sm,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(11, 16, 33, 0.78)",
    justifyContent: "center",
    padding: spacing.lg,
  },
  modalCard: {
    backgroundColor: colors.midnight800,
    borderWidth: 1,
    borderColor: colors.midnight600,
    borderRadius: radius.xl,
    padding: spacing.lg,
    ...shadows.md,
  },
  modalTitle: {
    color: colors.cream50,
    fontSize: typography.xl,
    fontWeight: "600",
    marginBottom: spacing.xs,
  },
  modalSubtitle: {
    color: colors.cream300,
    fontSize: typography.sm,
    marginBottom: spacing.base,
  },
  modalActions: {
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
});
