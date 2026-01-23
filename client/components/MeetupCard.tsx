import React from "react";
import { StyleSheet, View, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { ThemedText } from "@/components/ThemedText";
import { Avatar } from "@/components/Avatar";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { Meetup } from "@/lib/storage";

interface MeetupCardProps {
  meetup: Meetup;
  onPress: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function MeetupCard({ meetup, onPress }: MeetupCardProps) {
  const { theme } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.98, { damping: 15, stiffness: 150 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 150 });
  };

  const getTimeRemaining = () => {
    const scheduled = new Date(meetup.scheduledTime).getTime();
    const now = Date.now();
    const diff = scheduled - now;

    if (diff <= 0) return "Now";

    const minutes = Math.floor(diff / 60000);
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    return `${hours}h ${minutes % 60}m`;
  };

  const getStatusColor = () => {
    switch (meetup.status) {
      case "matched":
      case "active":
        return theme.link;
      case "completed":
        return theme.success;
      default:
        return theme.textSecondary;
    }
  };

  const getStatusLabel = () => {
    switch (meetup.status) {
      case "searching":
        return "Finding group...";
      case "matched":
        return "Group found!";
      case "active":
        return "In progress";
      case "completed":
        return "Completed";
      case "cancelled":
        return "Cancelled";
      default:
        return "";
    }
  };

  const arrivedCount = meetup.members.filter((m) => m.hasArrived).length;

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.card,
        {
          backgroundColor: theme.backgroundDefault,
          borderColor: theme.border,
        },
        Shadows.medium,
        animatedStyle,
      ]}
    >
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <ThemedText type="headline" style={styles.locationName}>
            {meetup.location.name}
          </ThemedText>
          <View style={styles.statusRow}>
            <View
              style={[styles.statusDot, { backgroundColor: getStatusColor() }]}
            />
            <ThemedText
              type="small"
              style={[styles.statusText, { color: getStatusColor() }]}
            >
              {getStatusLabel()}
            </ThemedText>
          </View>
        </View>
        <View style={styles.headerRight}>
          {meetup.status === "active" || meetup.status === "matched" ? (
            <View style={styles.timeContainer}>
              <Feather name="clock" size={14} color={theme.textSecondary} />
              <ThemedText type="small" style={styles.timeText}>
                {getTimeRemaining()}
              </ThemedText>
            </View>
          ) : null}
        </View>
      </View>

      <View style={styles.addressRow}>
        <Feather name="map-pin" size={14} color={theme.textSecondary} />
        <ThemedText type="small" style={styles.addressText}>
          {meetup.location.address}
        </ThemedText>
      </View>

      <View style={styles.footer}>
        <View style={styles.avatarStack}>
          {meetup.members.slice(0, 4).map((member, index) => (
            <View
              key={member.id}
              style={[styles.avatarWrapper, { marginLeft: index > 0 ? -8 : 0 }]}
            >
              <Avatar
                avatarIndex={member.avatarIndex}
                size={32}
                showCheckmark={member.hasArrived}
              />
            </View>
          ))}
          {meetup.members.length > 4 ? (
            <View
              style={[
                styles.moreMembers,
                { backgroundColor: theme.backgroundSecondary },
              ]}
            >
              <ThemedText type="small">
                +{meetup.members.length - 4}
              </ThemedText>
            </View>
          ) : null}
        </View>

        {meetup.status === "active" ? (
          <View style={styles.arrivedBadge}>
            <Feather name="check-circle" size={14} color={theme.success} />
            <ThemedText type="small" style={{ color: theme.success }}>
              {arrivedCount}/{meetup.members.length}
            </ThemedText>
          </View>
        ) : null}

        <Feather name="chevron-right" size={20} color={theme.textSecondary} />
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    gap: Spacing.md,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  headerLeft: {
    flex: 1,
    gap: Spacing.xs,
  },
  headerRight: {
    alignItems: "flex-end",
  },
  locationName: {
    flex: 1,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontWeight: "500",
  },
  timeContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  timeText: {
    opacity: 0.7,
  },
  addressRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    opacity: 0.7,
  },
  addressText: {
    flex: 1,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: Spacing.xs,
  },
  avatarStack: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  avatarWrapper: {
    borderWidth: 2,
    borderColor: "#FFFFFF",
    borderRadius: 18,
  },
  moreMembers: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: -8,
  },
  arrivedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    marginRight: Spacing.md,
  },
});
