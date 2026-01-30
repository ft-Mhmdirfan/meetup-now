import React, { useState, useEffect, useCallback } from "react";
import {
  StyleSheet,
  View,
  ScrollView,
  Platform,
  RefreshControl,
  Pressable,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withRepeat,
  withTiming,
  Easing,
  FadeIn,
  FadeInUp,
} from "react-native-reanimated";
import { ThemedText } from "@/components/ThemedText";
import { Card } from "@/components/Card";
import { MeetupCard } from "@/components/MeetupCard";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/context/AuthContext";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import {
  startMatching,
  simulateMatchFound,
  getActiveUsersCount,
  getEstimatedMatchTime,
} from "@/lib/matchingService";
import { getMeetups, Meetup } from "@/lib/storage";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const { user } = useAuth();
  const navigation = useNavigation<NavigationProp>();

  const [isSearching, setIsSearching] = useState(false);
  const [activeMeetup, setActiveMeetup] = useState<Meetup | null>(null);
  const [recentMeetups, setRecentMeetups] = useState<Meetup[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [activeUsers] = useState(getActiveUsersCount());
  const [estimatedTime] = useState(getEstimatedMatchTime());

  const buttonScale = useSharedValue(1);
  const pulseOpacity = useSharedValue(0.3);
  const searchRotation = useSharedValue(0);

  useEffect(() => {
    loadMeetups();
  }, []);

  useEffect(() => {
    pulseOpacity.value = withRepeat(
      withTiming(0.8, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
      -1,
      true,
    );
  }, []);

  useEffect(() => {
    if (isSearching) {
      searchRotation.value = withRepeat(
        withTiming(360, { duration: 1000, easing: Easing.linear }),
        -1,
        false,
      );
    } else {
      searchRotation.value = 0;
    }
  }, [isSearching]);

  const loadMeetups = async () => {
    const meetups = await getMeetups();
    const active = meetups.find(
      (m) => m.status === "active" || m.status === "matched",
    );
    setActiveMeetup(active || null);
    setRecentMeetups(
      meetups.filter((m) => m.status === "completed").slice(0, 3),
    );
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadMeetups();
    setRefreshing(false);
  }, []);

  const handleFreePress = async () => {
    if (!user) return;
    if (activeMeetup) {
      navigation.navigate("MeetupDetail", { meetupId: activeMeetup.id });
      return;
    }

    setIsSearching(true);
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    }

    try {
      const meetup = await startMatching(user.id, user.displayName);

      setTimeout(
        async () => {
          const matched = await simulateMatchFound(
            meetup.id,
            user.id,
            user.displayName,
          );
          setIsSearching(false);
          setActiveMeetup(matched);
          if (Platform.OS !== "web") {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          }
          navigation.navigate("MeetupDetail", { meetupId: matched.id });
        },
        2000 + Math.random() * 2000,
      );
    } catch (error) {
      console.error("Matching failed:", error);
      setIsSearching(false);
    }
  };

  const buttonAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: buttonScale.value }],
  }));

  const pulseAnimatedStyle = useAnimatedStyle(() => ({
    opacity: pulseOpacity.value,
    transform: [{ scale: 1.2 }],
  }));

  const searchAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${searchRotation.value}deg` }],
  }));

  const handleButtonPressIn = () => {
    buttonScale.value = withSpring(0.95, { damping: 15, stiffness: 150 });
  };

  const handleButtonPressOut = () => {
    buttonScale.value = withSpring(1, { damping: 15, stiffness: 150 });
  };

  const handleMeetupPress = (meetup: Meetup) => {
    navigation.navigate("MeetupDetail", { meetupId: meetup.id });
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: headerHeight + Spacing.xl,
          paddingBottom: tabBarHeight + Spacing["3xl"],
        },
      ]}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
      showsVerticalScrollIndicator={false}
    >
      <Animated.View entering={FadeInUp.duration(500).delay(100)}>
        <ThemedText type="h2" style={styles.heroText}>
          {activeMeetup
            ? "You have an active meetup!"
            : "Ready to meet people nearby?"}
        </ThemedText>
      </Animated.View>

      <Animated.View
        entering={FadeIn.duration(600).delay(300)}
        style={styles.buttonSection}
      >
        <View style={styles.buttonContainer}>
          {!isSearching && !activeMeetup ? (
            <Animated.View
              style={[
                styles.pulseRing,
                { borderColor: theme.link },
                pulseAnimatedStyle,
              ]}
            />
          ) : null}

          <AnimatedPressable
            onPress={handleFreePress}
            onPressIn={handleButtonPressIn}
            onPressOut={handleButtonPressOut}
            disabled={isSearching}
            style={[
              styles.freeButton,
              {
                backgroundColor: activeMeetup ? theme.success : theme.link,
              },
              Shadows.floating,
              buttonAnimatedStyle,
            ]}
            testID="button-im-free"
          >
            {isSearching ? (
              <View style={styles.searchingContent}>
                <Animated.View style={searchAnimatedStyle}>
                  <Feather name="loader" size={32} color="#FFFFFF" />
                </Animated.View>
                <ThemedText type="headline" style={styles.buttonText}>
                  Finding your group...
                </ThemedText>
              </View>
            ) : activeMeetup ? (
              <View style={styles.buttonContent}>
                <Feather name="users" size={40} color="#FFFFFF" />
                <ThemedText type="h3" style={styles.buttonText}>
                  View Meetup
                </ThemedText>
              </View>
            ) : (
              <View style={styles.buttonContent}>
                <Feather name="zap" size={40} color="#FFFFFF" />
                <ThemedText type="h3" style={styles.buttonText}>
                  I'm Free Now
                </ThemedText>
              </View>
            )}
          </AnimatedPressable>
        </View>
      </Animated.View>

      <Animated.View
        entering={FadeInUp.duration(500).delay(400)}
        style={styles.statsSection}
      >
        <Card
          elevation={1}
          style={[styles.statCard, { borderColor: theme.border }]}
        >
          <View style={styles.statRow}>
            <Feather name="users" size={18} color={theme.link} />
            <ThemedText type="body" style={styles.statLabel}>
              People nearby
            </ThemedText>
            <ThemedText type="headline" style={{ color: theme.link }}>
              {activeUsers}
            </ThemedText>
          </View>
        </Card>

        <Card
          elevation={1}
          style={[styles.statCard, { borderColor: theme.border }]}
        >
          <View style={styles.statRow}>
            <Feather name="clock" size={18} color={theme.link} />
            <ThemedText type="body" style={styles.statLabel}>
              Est. match time
            </ThemedText>
            <ThemedText type="headline" style={{ color: theme.link }}>
              {estimatedTime}
            </ThemedText>
          </View>
        </Card>
      </Animated.View>

      {recentMeetups.length > 0 ? (
        <Animated.View
          entering={FadeInUp.duration(500).delay(500)}
          style={styles.recentSection}
        >
          <ThemedText type="headline" style={styles.sectionTitle}>
            Recent Meetups
          </ThemedText>
          <View style={styles.recentList}>
            {recentMeetups.map((meetup) => (
              <MeetupCard
                key={meetup.id}
                meetup={meetup}
                onPress={() => handleMeetupPress(meetup)}
              />
            ))}
          </View>
        </Animated.View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing["2xl"],
  },
  heroText: {
    textAlign: "center",
    paddingHorizontal: Spacing.lg,
  },
  buttonSection: {
    alignItems: "center",
    paddingVertical: Spacing["3xl"],
  },
  buttonContainer: {
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  pulseRing: {
    position: "absolute",
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 3,
  },
  freeButton: {
    width: 200,
    height: 200,
    borderRadius: 100,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonContent: {
    alignItems: "center",
    gap: Spacing.md,
  },
  searchingContent: {
    alignItems: "center",
    gap: Spacing.lg,
  },
  buttonText: {
    color: "#FFFFFF",
    textAlign: "center",
    fontWeight: "700",
  },
  statsSection: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  statCard: {
    flex: 1,
    borderWidth: 1,
  },
  statRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  statLabel: {
    flex: 1,
    opacity: 0.7,
  },
  recentSection: {
    gap: Spacing.lg,
  },
  sectionTitle: {
    paddingHorizontal: Spacing.xs,
  },
  recentList: {
    gap: Spacing.md,
  },
});
