import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  View,
  FlatList,
  RefreshControl,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "@/components/ThemedText";
import { EventCard } from "@/components/EventCard";
import { EmptyState } from "@/components/EmptyState";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/context/SupabaseAuthContext";
import { Spacing } from "@/constants/theme";
import { supabaseEventsService, SupabaseEvent } from "@/lib/supabaseEventsService";

type NavigationProp = NativeStackNavigationProp<any>;

export default function RealTimeEventsScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const { user } = useAuth();
  const navigation = useNavigation<NavigationProp>();

  const [events, setEvents] = useState<SupabaseEvent[]>([]);
  const [memberships, setMemberships] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (!user) return;

    // Subscribe to real-time events
    const unsubscribeEvents = supabaseEventsService.subscribeToEvents(
      (updatedEvents) => {
        setEvents(updatedEvents);
        setIsLoading(false);
        setRefreshing(false);
      }
    );

    // Subscribe to this user's memberships
    const unsubscribeMemberships = supabaseEventsService.subscribeToMemberships(
      user.id,
      (eventIds) => setMemberships(new Set(eventIds))
    );

    return () => {
      unsubscribeEvents();
      unsubscribeMemberships();
    };
  }, [user]);

  const handleJoinEvent = async (eventId: string) => {
    if (!user) return;

    try {
      await supabaseEventsService.joinEvent(
        eventId,
        user.id,
        user.displayName || user.email || "User"
      );
      // No need to update state - real-time listener will handle it
    } catch (error) {
      console.error("Error joining event:", error);
      Alert.alert("Error", "Failed to join event. Please try again.");
    }
  };

  const handleLeaveEvent = async (eventId: string) => {
    if (!user) return;

    try {
      await supabaseEventsService.leaveEvent(eventId, user.id);
      // No need to update state - real-time listener will handle it
    } catch (error) {
      console.error("Error leaving event:", error);
      Alert.alert("Error", "Failed to leave event. Please try again.");
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    // Real-time listener will automatically refresh
    setTimeout(() => setRefreshing(false), 1000);
  };

  const handleEventPress = (event: SupabaseEvent) => {
    // Navigate to event details if needed
    console.log("Event pressed:", event.id);
  };

  const renderEmptyState = () => {
    if (isLoading) {
      return (
        <View style={styles.centerContainer}>
          <ThemedText type="body" style={{ color: theme.textSecondary }}>
            Loading events...
          </ThemedText>
        </View>
      );
    }

    return (
      <EmptyState
        image={require("../../assets/images/empty-meetups.png")}
        title="No Events Yet"
        message="Be the first to host an event! Tap the button below to create one."
      />
    );
  };

  const renderItem = ({ item }: { item: SupabaseEvent }) => {
    const isMember = memberships.has(item.id) || item.host_id === user?.id;
    const isHost = item.host_id === user?.id;
    return (
      <EventCard
        event={item}
        userId={user?.id || ""}
        isMember={isMember}
        isHost={isHost}
        onJoin={handleJoinEvent}
        onLeave={handleLeaveEvent}
        onPress={() => handleEventPress(item)}
      />
    );
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.headerContent}>
        <Feather name="zap" size={24} color="#5B8CFF" />
        <ThemedText type="h3" style={{ marginLeft: 8 }}>
          Live Events
        </ThemedText>
      </View>
      <View style={styles.liveIndicator}>
        <View style={styles.liveDot} />
        <ThemedText type="small" style={{ color: theme.textSecondary, marginLeft: 6 }}>
          Real-time updates
        </ThemedText>
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <FlatList
        data={events}
        renderItem={renderItem}
        keyExtractor={(item) => item.id!}
        contentContainerStyle={[
          styles.listContent,
          {
            paddingBottom: insets.bottom + Spacing.xl,
          },
          events.length === 0 && styles.emptyListContent,
        ]}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmptyState}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
  },
  emptyListContent: {
    flex: 1,
    justifyContent: "center",
  },
  separator: {
    height: Spacing.md,
  },
  centerContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.xl,
  },
  header: {
    marginBottom: Spacing.lg,
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  liveIndicator: {
    flexDirection: "row",
    alignItems: "center",
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#4CAF50",
  },
});
