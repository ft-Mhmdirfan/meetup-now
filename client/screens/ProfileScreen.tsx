import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  View,
  TextInput,
  Pressable,
  Platform,
  Switch,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Slider from "@react-native-community/slider";
import Animated, { FadeInUp } from "react-native-reanimated";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { ThemedText } from "@/components/ThemedText";
import { Avatar } from "@/components/Avatar";
import { Card } from "@/components/Card";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/context/AuthContext";
import { Spacing, BorderRadius } from "@/constants/theme";
import {
  getPreferences,
  savePreferences,
  UserPreferences,
} from "@/lib/storage";

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const { user, updateUser, logout } = useAuth();

  const [displayName, setDisplayName] = useState(user?.displayName || "");
  const [preferences, setPreferences] = useState<UserPreferences>({
    notificationsEnabled: true,
    radiusKm: 5,
  });
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    loadPreferences();
  }, []);

  const loadPreferences = async () => {
    const prefs = await getPreferences();
    setPreferences(prefs);
  };

  const handleSaveName = async () => {
    if (displayName.trim() && displayName !== user?.displayName) {
      await updateUser({ displayName: displayName.trim() });
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    }
    setIsEditing(false);
  };

  const handleToggleNotifications = async (value: boolean) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    const newPrefs = { ...preferences, notificationsEnabled: value };
    setPreferences(newPrefs);
    await savePreferences(newPrefs);
  };

  const handleRadiusChange = async (value: number) => {
    const rounded = Math.round(value);
    const newPrefs = { ...preferences, radiusKm: rounded };
    setPreferences(newPrefs);
    await savePreferences(newPrefs);
  };

  const handleLogout = async () => {
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }
    await logout();
  };

  const handleAvatarPress = async () => {
    if (!user) return;
    const newIndex = ((user.avatarIndex || 0) + 1) % 2;
    await updateUser({ avatarIndex: newIndex });
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  return (
    <KeyboardAwareScrollViewCompat
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: headerHeight + Spacing.xl,
          paddingBottom: tabBarHeight + Spacing.xl,
        },
      ]}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
    >
      <Animated.View
        entering={FadeInUp.duration(400).delay(100)}
        style={styles.avatarSection}
      >
        <Pressable
          onPress={handleAvatarPress}
          style={({ pressed }) => [
            styles.avatarContainer,
            { opacity: pressed ? 0.8 : 1 },
          ]}
        >
          <Avatar avatarIndex={user?.avatarIndex || 0} size={80} />
          <View
            style={[
              styles.editBadge,
              { backgroundColor: theme.backgroundSecondary },
            ]}
          >
            <Feather name="camera" size={14} color={theme.text} />
          </View>
        </Pressable>
        <ThemedText type="small" style={styles.avatarHint}>
          Tap to change avatar
        </ThemedText>
      </Animated.View>

      <Animated.View
        entering={FadeInUp.duration(400).delay(200)}
        style={styles.section}
      >
        <Card
          elevation={1}
          style={[styles.card, { borderColor: theme.border }]}
        >
          <ThemedText type="headline" style={styles.sectionTitle}>
            Display Name
          </ThemedText>
          <View style={styles.nameRow}>
            {isEditing ? (
              <TextInput
                style={[
                  styles.nameInput,
                  {
                    color: theme.text,
                    backgroundColor: theme.backgroundSecondary,
                  },
                ]}
                value={displayName}
                onChangeText={setDisplayName}
                autoFocus
                onBlur={handleSaveName}
                onSubmitEditing={handleSaveName}
                returnKeyType="done"
                testID="input-display-name"
              />
            ) : (
              <Pressable
                onPress={() => setIsEditing(true)}
                style={({ pressed }) => [
                  styles.nameDisplay,
                  { opacity: pressed ? 0.7 : 1 },
                ]}
              >
                <ThemedText type="body">{user?.displayName}</ThemedText>
                <Feather name="edit-2" size={16} color={theme.textSecondary} />
              </Pressable>
            )}
          </View>
        </Card>
      </Animated.View>

      <Animated.View
        entering={FadeInUp.duration(400).delay(300)}
        style={styles.section}
      >
        <Card
          elevation={1}
          style={[styles.card, { borderColor: theme.border }]}
        >
          <ThemedText type="headline" style={styles.sectionTitle}>
            Preferences
          </ThemedText>

          <View style={styles.preferenceRow}>
            <View style={styles.preferenceInfo}>
              <Feather name="bell" size={20} color={theme.text} />
              <ThemedText type="body">Notifications</ThemedText>
            </View>
            <Switch
              value={preferences.notificationsEnabled}
              onValueChange={handleToggleNotifications}
              trackColor={{ false: theme.border, true: theme.link }}
              thumbColor="#FFFFFF"
              testID="switch-notifications"
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.preferenceColumn}>
            <View style={styles.preferenceInfo}>
              <Feather name="map-pin" size={20} color={theme.text} />
              <ThemedText type="body">Search Radius</ThemedText>
              <ThemedText type="body" style={{ color: theme.link }}>
                {preferences.radiusKm} km
              </ThemedText>
            </View>
            <Slider
              style={styles.slider}
              minimumValue={1}
              maximumValue={20}
              step={1}
              value={preferences.radiusKm}
              onSlidingComplete={handleRadiusChange}
              minimumTrackTintColor={theme.link}
              maximumTrackTintColor={theme.border}
              thumbTintColor={theme.link}
            />
          </View>
        </Card>
      </Animated.View>

      <Animated.View
        entering={FadeInUp.duration(400).delay(400)}
        style={styles.section}
      >
        <Card
          elevation={1}
          style={[styles.card, { borderColor: theme.border }]}
        >
          <ThemedText type="headline" style={styles.sectionTitle}>
            Settings
          </ThemedText>

          <Pressable
            style={({ pressed }) => [
              styles.settingRow,
              { opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <View style={styles.settingInfo}>
              <Feather name="shield" size={20} color={theme.text} />
              <ThemedText type="body">Privacy Policy</ThemedText>
            </View>
            <Feather
              name="chevron-right"
              size={20}
              color={theme.textSecondary}
            />
          </Pressable>

          <View style={styles.divider} />

          <Pressable
            style={({ pressed }) => [
              styles.settingRow,
              { opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <View style={styles.settingInfo}>
              <Feather name="file-text" size={20} color={theme.text} />
              <ThemedText type="body">Terms of Service</ThemedText>
            </View>
            <Feather
              name="chevron-right"
              size={20}
              color={theme.textSecondary}
            />
          </Pressable>

          <View style={styles.divider} />

          <Pressable
            style={({ pressed }) => [
              styles.settingRow,
              { opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <View style={styles.settingInfo}>
              <Feather name="help-circle" size={20} color={theme.text} />
              <ThemedText type="body">Help & Support</ThemedText>
            </View>
            <Feather
              name="chevron-right"
              size={20}
              color={theme.textSecondary}
            />
          </Pressable>
        </Card>
      </Animated.View>

      <Animated.View
        entering={FadeInUp.duration(400).delay(500)}
        style={styles.logoutSection}
      >
        <Pressable
          onPress={handleLogout}
          style={({ pressed }) => [
            styles.logoutButton,
            {
              backgroundColor: theme.backgroundDefault,
              borderColor: "#FF3B30",
              opacity: pressed ? 0.8 : 1,
              transform: [{ scale: pressed ? 0.98 : 1 }],
            },
          ]}
          testID="button-logout"
        >
          <Feather name="log-out" size={18} color="#FF3B30" />
          <ThemedText type="body" style={styles.logoutText}>
            Log Out
          </ThemedText>
        </Pressable>
      </Animated.View>
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.lg,
  },
  avatarSection: {
    alignItems: "center",
    gap: Spacing.sm,
    paddingVertical: Spacing.lg,
  },
  avatarContainer: {
    position: "relative",
  },
  editBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  avatarHint: {
    opacity: 0.5,
  },
  section: {
    gap: Spacing.md,
  },
  card: {
    borderWidth: 1,
    gap: Spacing.md,
  },
  sectionTitle: {
    marginBottom: Spacing.xs,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  nameInput: {
    flex: 1,
    fontSize: 16,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.sm,
  },
  nameDisplay: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: Spacing.xs,
  },
  preferenceRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  preferenceColumn: {
    gap: Spacing.md,
  },
  preferenceInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    flex: 1,
  },
  slider: {
    width: "100%",
    height: 40,
  },
  divider: {
    height: 1,
    backgroundColor: "rgba(128, 128, 128, 0.2)",
    marginVertical: Spacing.xs,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: Spacing.xs,
  },
  settingInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  logoutSection: {
    paddingTop: Spacing.lg,
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
  },
  logoutText: {
    color: "#FF3B30",
    fontWeight: "600",
  },
});
