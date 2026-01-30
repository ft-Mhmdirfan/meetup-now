import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  View,
  ScrollView,
  Pressable,
  Image,
  ImageBackground,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import Animated, { FadeInUp } from "react-native-reanimated";
import { ThemedText } from "@/components/ThemedText";
import { Card } from "@/components/Card";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/context/AuthContext";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { startMatching, simulateMatchFound } from "@/lib/matchingService";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

interface MeetupNearby {
  id: string;
  title: string;
  time: string;
  participants: string[];
  image: string;
  participantCount: number;
}

const mockMeetups: MeetupNearby[] = [
  {
    id: "1",
    title: "Coffee Hangout",
    time: "in 15 min",
    participants: ["user1", "user2", "user3"],
    image: "https://images.unsplash.com/photo-1521017432531-fbd92d768814?w=400&h=200&fit=crop",
    participantCount: 3,
  },
  {
    id: "2",
    title: "Evening Walk at Riverside",
    time: "in 2 hours",
    participants: ["user4", "user5"],
    image: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&h=200&fit=crop",
    participantCount: 3,
  },
];

export default function NewHomeScreen() {
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme, colorScheme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const navigation = useNavigation<NavigationProp>();
  const [meetups] = useState<MeetupNearby[]>(mockMeetups);
  const [isSearching, setIsSearching] = useState(false);

  const handleFindMeetup = async () => {
    if (!user) {
      Alert.alert("Please log in", "You need to be logged in to find meetups");
      return;
    }

    setIsSearching(true);
    try {
      const meetup = await startMatching(user.id, user.displayName || "User");
      
      setTimeout(async () => {
        const matched = await simulateMatchFound(
          meetup.id,
          user.id,
          user.displayName || "User"
        );
        setIsSearching(false);
        Alert.alert(
          "Match Found!", 
          "We found a meetup for you!", 
          [
            {
              text: "View Details",
              onPress: () => navigation.navigate("MeetupDetail", { meetupId: matched.id })
            }
          ]
        );
      }, 2000);
    } catch (error) {
      setIsSearching(false);
      Alert.alert("Error", "Failed to find a meetup. Please try again.");
    }
  };

  const handleNotifications = () => {
    console.log("Notifications pressed");
  };

  const handleProfile = () => {
    console.log("Profile pressed");
  };

  const handleJoinMeetup = (meetup: MeetupNearby) => {
    Alert.alert(
      "Join Meetup",
      `Would you like to join "${meetup.title}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Join",
          onPress: () => {
            Alert.alert("Success!", `You've joined "${meetup.title}". Check your meetups tab for details.`);
          }
        }
      ]
    );
  };

  const renderMeetupCard = (meetup: MeetupNearby) => (
    <Pressable key={meetup.id} onPress={() => handleJoinMeetup(meetup)}>
      <Card style={styles.meetupCard} elevation={2}>
        <ImageBackground
          source={{ uri: meetup.image }}
          style={styles.meetupImage}
          imageStyle={{ borderRadius: BorderRadius.md }}
        >
          <View style={styles.meetupOverlay}>
            <View style={styles.meetupContent}>
              <ThemedText type="h4" style={styles.meetupTitle}>
                {meetup.title}
              </ThemedText>
              <ThemedText type="body" style={styles.meetupTime}>
                {meetup.time}
              </ThemedText>
              <View style={styles.participantAvatars}>
                {meetup.participants.slice(0, 3).map((participant, index) => (
                  <View
                    key={participant}
                    style={[
                      styles.avatar,
                      { marginLeft: index > 0 ? -8 : 0 },
                    ]}
                  >
                    <View style={styles.avatarPlaceholder} />
                  </View>
                ))}
              </View>
            </View>
            <View style={styles.meetupIcons}>
              <View style={styles.iconBadge}>
                <Feather name="user" size={16} color="#4285F4" />
              </View>
              <View style={[styles.iconBadge, { backgroundColor: "#34A853" }]}>
                <ThemedText style={styles.badgeText}>{meetup.participantCount}+</ThemedText>
              </View>
            </View>
          </View>
        </ImageBackground>
      </Card>
    </Pressable>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + Spacing.md }]}>
        <ThemedText type="h2" style={styles.headerTitle}>
          Home
        </ThemedText>
        <View style={styles.headerIcons}>
          <Pressable onPress={handleNotifications} style={styles.iconButton}>
            <Feather name="bell" size={24} color={theme.text} />
          </Pressable>
          <Pressable onPress={toggleTheme} style={[styles.themeToggle, { backgroundColor: theme.backgroundSecondary }]}>
            <Feather 
              name={colorScheme === 'dark' ? 'sun' : 'moon'} 
              size={20} 
              color={theme.text} 
            />
          </Pressable>
          <Pressable onPress={handleProfile} style={styles.iconButton}>
            <View style={[styles.profileIcon, { backgroundColor: theme.textSecondary }]}>
              <Feather name="chevron-down" size={20} color={theme.backgroundDefault} />
            </View>
          </Pressable>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: tabBarHeight + 80 }
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Map Section */}
        <Animated.View entering={FadeInUp.duration(500).delay(100)}>
          <Card style={styles.mapCard} elevation={2}>
            <ImageBackground
              source={{
                uri: "https://images.unsplash.com/photo-1524661135-423995f22d0b?w=400&h=300&fit=crop",
              }}
              style={styles.mapContainer}
              imageStyle={{ borderRadius: BorderRadius.md }}
            >
              <View style={styles.mapOverlay}>
                {/* Location marker with avatars */}
                <View style={styles.locationMarker}>
                  <View style={styles.markerContent}>
                    <ThemedText type="small" style={[styles.markerText, { color: theme.text }]}>
                      Central Park Café
                    </ThemedText>
                    <View style={styles.markerPin}>
                      <Feather name="map-pin" size={16} color="#FF4444" />
                    </View>
                  </View>
                  <View style={styles.markerAvatars}>
                    {[1, 2, 3].map((i) => (
                      <View key={i} style={[styles.markerAvatar, { marginLeft: i > 1 ? -6 : 0 }]}>
                        <View style={styles.avatarPlaceholder} />
                      </View>
                    ))}
                  </View>
                </View>
              </View>
            </ImageBackground>
          </Card>
        </Animated.View>

        {/* Meetups Nearby Section */}
        <Animated.View entering={FadeInUp.duration(500).delay(200)}>
          <ThemedText type="h3" style={styles.sectionTitle}>
            Meetups Nearby
          </ThemedText>
          <View style={styles.meetupsContainer}>
            {meetups.map(renderMeetupCard)}
          </View>
        </Animated.View>
      </ScrollView>

      {/* Bottom Button */}
      <View style={[
        styles.bottomContainer, 
        { 
          paddingBottom: tabBarHeight + insets.bottom + Spacing.sm,
          backgroundColor: theme.backgroundRoot,
          borderTopColor: theme.border
        }
      ]}>
        <Pressable
          onPress={handleFindMeetup}
          disabled={isSearching}
          style={[
            styles.findMeetupButton, 
            Shadows.large,
            isSearching && styles.buttonDisabled
          ]}
        >
          {isSearching ? (
            <View style={styles.searchingContent}>
              <Feather name="loader" size={20} color="#FFFFFF" />
              <ThemedText type="h4" style={styles.buttonText}>
                Finding...
              </ThemedText>
            </View>
          ) : (
            <ThemedText type="h4" style={styles.buttonText}>
              I'm Free! Find a Meetup
            </ThemedText>
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  headerTitle: {
    fontWeight: "700",
  },
  headerIcons: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  iconButton: {
    padding: Spacing.xs,
  },
  themeToggle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  profileIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
  },
  mapCard: {
    marginBottom: Spacing.xl,
  },
  mapContainer: {
    height: 200,
    justifyContent: "center",
    alignItems: "center",
  },
  mapOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  locationMarker: {
    alignItems: "center",
  },
  markerContent: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.sm,
    ...Shadows.medium,
  },
  markerText: {
    fontWeight: "600",
    marginRight: Spacing.sm,
  },
  markerPin: {
    marginLeft: Spacing.xs,
  },
  markerAvatars: {
    flexDirection: "row",
    alignItems: "center",
  },
  markerAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  sectionTitle: {
    marginBottom: Spacing.lg,
    fontWeight: "700",
  },
  meetupsContainer: {
    gap: Spacing.lg,
  },
  meetupCard: {
    overflow: "hidden",
  },
  meetupImage: {
    height: 120,
  },
  meetupOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.3)",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    padding: Spacing.md,
  },
  meetupContent: {
    flex: 1,
  },
  meetupTitle: {
    color: "#FFFFFF",
    fontWeight: "700",
    marginBottom: Spacing.xs,
  },
  meetupTime: {
    color: "#FFFFFF",
    opacity: 0.9,
    marginBottom: Spacing.sm,
  },
  participantAvatars: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#FFFFFF",
  },
  avatarPlaceholder: {
    flex: 1,
    backgroundColor: "#9CA3AF",
    borderRadius: 12,
  },
  meetupIcons: {
    flexDirection: "row",
    gap: Spacing.xs,
  },
  iconBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  bottomContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    borderTopWidth: 1,
  },
  findMeetupButton: {
    backgroundColor: "#4285F4",
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.xl,
    alignItems: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  searchingContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
});