import React, { useState, useEffect, useCallback } from "react";
import { StyleSheet, View, FlatList, RefreshControl } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import SegmentedControl from "@react-native-segmented-control/segmented-control";
import { ThemedText } from "@/components/ThemedText";
import { MeetupCard } from "@/components/MeetupCard";
import { EmptyState } from "@/components/EmptyState";
import { MeetupCardSkeleton } from "@/components/LoadingSkeleton";
import { MeetupMapView } from "@/components/MeetupMapView";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/context/SupabaseAuthContext";
import { Spacing } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { getMeetups, Meetup } from "@/lib/storage";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function MeetupsScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme, isDark } = useTheme();
  const { user } = useAuth();
  const navigation = useNavigation<NavigationProp>();

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [meetups, setMeetups] = useState<Meetup[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadMeetups();
    }, []),
  );

  const loadMeetups = async () => {
    try {
      const data = await getMeetups();
      setMeetups(data);
    } catch (error) {
      console.error("Failed to load meetups:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadMeetups();
    setRefreshing(false);
  }, []);

  const activeMeetups = meetups.filter(
    (m) =>
      m.status === "active" ||
      m.status === "matched" ||
      m.status === "searching",
  );

  const pastMeetups = meetups.filter(
    (m) => m.status === "completed" || m.status === "cancelled",
  );

  const myMeetups = meetups.filter(
    (m) => (m as any).createdBy === user?.id,
  );

  const displayedMeetups = 
    selectedIndex === 0 ? activeMeetups : 
    selectedIndex === 1 ? myMeetups : 
    pastMeetups;

  const handleMeetupPress = (meetup: Meetup) => {
    navigation.navigate("MeetupDetail", { meetupId: meetup.id });
  };

  const handleStartMeetup = () => {
    navigation.navigate("Main");
  };

  const renderEmptyState = () => {
    if (isLoading) {
      return (
        <View style={styles.loadingContainer}>
          <MeetupCardSkeleton />
          <MeetupCardSkeleton />
        </View>
      );
    }

    if (selectedIndex === 0) {
      return (
        <EmptyState
          image={require("../../assets/images/empty-meetups.png")}
          title="No active meetups"
          message="Press the 'I'm Free Now' button to find people nearby and start a meetup!"
          actionLabel="Find People"
          onAction={handleStartMeetup}
        />
      );
    }

    if (selectedIndex === 1) {
      return (
        <EmptyState
          image={require("../../assets/images/empty-meetups.png")}
          title="No hosted meetups"
          message="You haven't hosted any meetups yet. Create your first event!"
          actionLabel="Host Meetup"
          onAction={() => navigation.navigate("HostMeetup" as any)}
        />
      );
    }

    return (
      <EmptyState
        image={require("../../assets/images/empty-history.png")}
        title="No past meetups"
        message="Your completed meetups will appear here. Start your first meetup today!"
      />
    );
  };

  const renderItem = ({ item }: { item: Meetup }) => (
    <MeetupCard meetup={item} onPress={() => handleMeetupPress(item)} />
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <View
        style={[
          styles.segmentContainer,
          {
            paddingTop: headerHeight + Spacing.md,
            backgroundColor: theme.backgroundRoot,
          },
        ]}
      >
        <SegmentedControl
          values={["Active", "My Meetups", "Past"]}
          selectedIndex={selectedIndex}
          onChange={(event) =>
            setSelectedIndex(event.nativeEvent.selectedSegmentIndex)
          }
          style={styles.segmentControl}
          appearance={isDark ? "dark" : "light"}
          testID="segment-meetups"
        />
      </View>

      <FlatList
        data={displayedMeetups}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          {
            paddingBottom: tabBarHeight + Spacing.xl,
          },
          displayedMeetups.length === 0 && styles.emptyListContent,
        ]}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          displayedMeetups.length > 0 ? (
            <MeetupMapView
              meetups={displayedMeetups}
              onMarkerPress={handleMeetupPress}
            />
          ) : null
        }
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
  segmentContainer: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  segmentControl: {
    height: 36,
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    gap: Spacing.md,
  },
  emptyListContent: {
    flex: 1,
    justifyContent: "center",
  },
  separator: {
    height: Spacing.md,
  },
  loadingContainer: {
    gap: Spacing.md,
    paddingVertical: Spacing.xl,
  },
});
