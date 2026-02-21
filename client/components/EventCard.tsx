import React from "react";
import { StyleSheet, View, Pressable, Alert } from "react-native";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { BorderRadius, Shadows, Spacing } from "@/constants/theme";
import { SupabaseEvent } from "@/lib/supabaseEventsService";

interface EventCardProps {
  event: SupabaseEvent;
  userId: string;
  isMember: boolean;
  isHost: boolean;
  onJoin: (eventId: string) => void;
  onLeave: (eventId: string) => void;
  onPress?: () => void;
}

export function EventCard({ event, userId, isMember, isHost, onJoin, onLeave, onPress }: EventCardProps) {
  const { theme } = useTheme();
  const isFull = event.member_count >= event.group_size;

  const handleJoinPress = () => {
    if (isFull) {
      Alert.alert("Event Full", "This event has reached maximum capacity.");
      return;
    }
    if (isMember) {
      Alert.alert(
        "Leave Event",
        "Are you sure you want to leave this event?",
        [
          { text: "Cancel", style: "cancel" },
          { text: "Leave", style: "destructive", onPress: () => onLeave(event.id!) },
        ]
      );
    } else {
      onJoin(event.id!);
    }
  };

  const getCategoryIcon = (category?: string) => {
    switch (category) {
      case "Coffee": return "coffee";
      case "Walk": return "activity";
      case "Food": return "shopping-bag";
      case "Games": return "target";
      case "Study": return "book";
      case "Networking": return "briefcase";
      default: return "calendar";
    }
  };

  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.card,
        {
          backgroundColor: theme.backgroundDefault,
          borderColor: theme.border,
        },
      ]}
    >
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <View style={[styles.iconContainer, { backgroundColor: "#E6ECFF" }]}>
            <Feather name={getCategoryIcon(event.category) as any} size={20} color="#5B8CFF" />
          </View>
          <View style={styles.titleContent}>
            <ThemedText type="h4" numberOfLines={1}>
              {event.title}
            </ThemedText>
            {isHost && (
              <View style={styles.hostBadge}>
                <ThemedText type="small" style={{ color: "#5B8CFF", fontSize: 11 }}>
                  HOST
                </ThemedText>
              </View>
            )}
          </View>
        </View>
      </View>

      <View style={styles.content}>
        <View style={styles.infoRow}>
          <Feather name="map-pin" size={14} color={theme.textSecondary} />
          <ThemedText
            type="small"
            style={{ color: theme.textSecondary, marginLeft: 6 }}
            numberOfLines={1}
          >
            {event.location}
          </ThemedText>
        </View>

        {event.time && (
          <View style={styles.infoRow}>
            <Feather name="clock" size={14} color={theme.textSecondary} />
            <ThemedText
              type="small"
              style={{ color: theme.textSecondary, marginLeft: 6 }}
            >
              {`${event.date} • ${event.time}`}
            </ThemedText>
          </View>
        )}

        <View style={styles.membersRow}>
          <View style={styles.membersInfo}>
            <Feather name="users" size={14} color={theme.text} />
            <ThemedText type="small" style={{ marginLeft: 6 }}>
              {event.member_count}/{event.group_size} members
            </ThemedText>
          </View>

          {isFull && !isMember && (
            <View style={styles.fullBadge}>
              <ThemedText type="small" style={{ color: "#FF6B6B", fontSize: 11 }}>
                FULL
              </ThemedText>
            </View>
          )}
        </View>
      </View>

      <View style={styles.footer}>
        <Pressable
          onPress={handleJoinPress}
          disabled={isFull && !isMember}
          style={[
            styles.joinButton,
            isFull && !isMember && styles.disabledButton,
          ]}
        >
          <LinearGradient
            colors={
              isMember
                ? ["#FF6B6B", "#FF8E8E"]
                : isFull
                ? ["#CCCCCC", "#AAAAAA"]
                : ["#5B8CFF", "#7C5BFF"]
            }
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.joinButtonGradient}
          >
            <Feather
              name={isMember ? "user-minus" : "user-plus"}
              size={16}
              color="#FFFFFF"
            />
            <ThemedText
              type="small"
              style={{ color: "#FFFFFF", marginLeft: 6, fontWeight: "600" }}
            >
              {isMember ? "Leave" : isFull ? "Full" : "Join"}
            </ThemedText>
          </LinearGradient>
        </Pressable>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    overflow: "hidden",
    ...Shadows.medium,
  },
  header: {
    padding: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  titleContent: {
    flex: 1,
    marginLeft: Spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  hostBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    backgroundColor: "#E6ECFF",
  },
  content: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.sm,
    gap: 6,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  membersRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 4,
  },
  membersInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  fullBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    backgroundColor: "#FFE6E6",
  },
  footer: {
    padding: Spacing.md,
    paddingTop: Spacing.sm,
  },
  joinButton: {
    borderRadius: BorderRadius.full,
    overflow: "hidden",
  },
  joinButtonGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
  },
  disabledButton: {
    opacity: 0.6,
  },
});
