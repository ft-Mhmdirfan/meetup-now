import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  View,
  ScrollView,
  Pressable,
  ImageBackground,
  Image,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import Animated, { FadeInUp } from "react-native-reanimated";
import { ThemedText } from "@/components/ThemedText";
import { Card } from "@/components/Card";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/context/AuthContext";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";

interface MeetupMemory {
  id: string;
  title: string;
  description: string;
  image: string;
  timeAgo: string;
  likes: number;
  comments: number;
  participants: string[];
}

const mockMemories: MeetupMemory[] = [
  {
    id: "1",
    title: "Weekend Coffee Chat",
    description: "Had a great coffee meetup with new friends today! ☕ Great talks and lots of laughs at Riverside Café.",
    image: "https://images.unsplash.com/photo-1521017432531-fbd92d768814?w=400&h=200&fit=crop",
    timeAgo: "3h ago",
    likes: 10,
    comments: 4,
    participants: ["Emma", "Chris"],
  },
  {
    id: "2",
    title: "Morning Hike & Sunrise Views",
    description: "Really enjoyed this morning's hike with Emma and Chris! 🏔️ We hiked to the top for a perfect sunrise view.",
    image: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&h=200&fit=crop",
    timeAgo: "2 days ago",
    likes: 8,
    comments: 0,
    participants: ["Sara"],
  },
];

export default function NewProfileScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const { user } = useAuth();
  const navigation = useNavigation();
  const [memories] = useState<MeetupMemory[]>(mockMemories);
  const [showAllMemories, setShowAllMemories] = useState(false);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [unreadCount, setUnreadCount] = useState(2);

  useEffect(() => {
    const interval = setInterval(() => {
      setUnreadCount(prev => prev + 1);
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const sampleImages = [
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face'
  ];

  const pickImageFromGallery = () => {
    const randomImage = sampleImages[Math.floor(Math.random() * sampleImages.length)];
    setProfileImage(randomImage);
    Alert.alert('Success!', 'Profile picture updated! (Demo mode - using sample images)');
  };

  const handleProfilePicture = () => {
    Alert.alert(
      "Change Profile Picture",
      "Select a random profile picture?",
      [
        { text: "Change Picture", onPress: pickImageFromGallery },
        { text: "Cancel", style: "cancel" }
      ]
    );
  };

  const handleBack = () => {
    navigation.goBack();
  };

  const handleNotifications = () => {
    Alert.alert(
      "Notifications",
      "• New meetup invitation (2m ago)\n• Memory liked by Emma (1h ago)\n• Coffee meetup starting soon (3h ago)",
      [
        { text: "Mark All Read", onPress: () => setUnreadCount(0) },
        { text: "Close", style: "cancel" }
      ]
    );
  };

  const handleNewMemory = () => {
    console.log("New memory pressed");
  };

  const handleInviteFriends = () => {
    console.log("Invite friends pressed");
  };

  const handleWriteMemory = () => {
    console.log("Write memory pressed");
  };

  const renderMemoryCard = (memory: MeetupMemory) => (
    <Card key={memory.id} style={styles.memoryCard} elevation={1}>
      <View style={styles.memoryHeader}>
        <View style={styles.memoryUserInfo}>
          <View style={styles.memoryAvatar}>
            <View style={styles.avatarPlaceholder} />
            <View style={styles.verifiedBadge}>
              <Feather name="check" size={12} color="#FFFFFF" />
            </View>
          </View>
          <View>
            <ThemedText type="headline">Alex Mitchell</ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              {memory.timeAgo}
            </ThemedText>
          </View>
        </View>
        <Pressable style={styles.moreButton}>
          <Feather name="more-horizontal" size={20} color={theme.textSecondary} />
        </Pressable>
      </View>

      <ThemedText type="headline" style={styles.memoryTitle}>
        {memory.title}
      </ThemedText>
      <ThemedText type="body" style={styles.memoryDescription}>
        {memory.description}
      </ThemedText>

      <ImageBackground
        source={{ uri: memory.image }}
        style={styles.memoryImage}
        imageStyle={{ borderRadius: BorderRadius.md }}
      >
        <View style={styles.imageOverlay}>
          <View style={styles.participantCount}>
            <Feather name="users" size={16} color="#FFFFFF" />
            <ThemedText style={styles.countText}>3</ThemedText>
            <ThemedText style={styles.countText}>• 10</ThemedText>
            <Feather name="chevron-right" size={16} color="#FFFFFF" />
          </View>
        </View>
      </ImageBackground>

      <View style={styles.memoryActions}>
        <View style={styles.actionLeft}>
          <View style={styles.reactionIcons}>
            <View style={styles.heartIcon}>
              <Feather name="heart" size={16} color="#FF3B30" />
            </View>
            <View style={styles.starIcon}>
              <Feather name="star" size={16} color="#FF9500" />
            </View>
          </View>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            You, {memory.participants.join(", ")}
          </ThemedText>
        </View>
        <View style={styles.actionRight}>
          <View style={styles.actionItem}>
            <Feather name="thumbs-up" size={16} color={theme.textSecondary} />
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              {memory.likes}
            </ThemedText>
          </View>
          <View style={styles.actionItem}>
            <Feather name="message-circle" size={16} color={theme.textSecondary} />
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              {memory.comments}
            </ThemedText>
          </View>
          <Pressable style={styles.actionItem}>
            <Feather name="share" size={16} color={theme.textSecondary} />
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              Share
            </ThemedText>
          </Pressable>
        </View>
      </View>
    </Card>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + Spacing.md }]}>
        <Pressable onPress={handleBack} style={styles.backButton}>
          <Feather name="arrow-left" size={24} color={theme.text} />
        </Pressable>
        <View style={styles.headerIcons}>
          <Pressable onPress={handleNotifications} style={styles.iconButton}>
            <Feather name="bell" size={24} color={theme.text} />
            {unreadCount > 0 && (
              <View style={styles.notificationBadge}>
                <ThemedText style={styles.badgeText}>{unreadCount}</ThemedText>
              </View>
            )}
          </Pressable>
          <Pressable style={styles.iconButton}>
            <View style={[styles.profileIcon, { backgroundColor: theme.textSecondary }]}>
              <Feather name="chevron-down" size={20} color={theme.backgroundDefault} />
            </View>
          </Pressable>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Header */}
        <Animated.View entering={FadeInUp.duration(500).delay(100)}>
          <ImageBackground
            source={{
              uri: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=200&fit=crop",
            }}
            style={styles.profileHeader}
            imageStyle={{ borderRadius: BorderRadius.md }}
          >
            <View style={styles.profileOverlay}>
              <Pressable onPress={handleProfilePicture} style={styles.profileAvatar}>
                {profileImage ? (
                  <Image source={{ uri: profileImage }} style={styles.avatarLarge} />
                ) : (
                  <View style={styles.avatarLarge} />
                )}
                <View style={styles.verifiedBadgeLarge}>
                  <Feather name="check" size={16} color="#FFFFFF" />
                </View>
              </Pressable>
            </View>
          </ImageBackground>
        </Animated.View>

        {/* Profile Info */}
        <Animated.View entering={FadeInUp.duration(500).delay(200)} style={styles.profileInfo}>
          <ThemedText type="h2" style={styles.profileName}>
            Alex Mitchell
          </ThemedText>
          <View style={styles.profileBadges}>
            <View style={styles.verifiedBadgeText}>
              <Feather name="check-circle" size={16} color="#34A853" />
              <ThemedText type="small" style={{ color: "#34A853" }}>
                Verified
              </ThemedText>
            </View>
            <View style={styles.profileBadge}>
              <Feather name="shield" size={14} color={theme.textSecondary} />
            </View>
          </View>
          <View style={styles.profileDetails}>
            <View style={styles.detailItem}>
              <Feather name="map-pin" size={16} color={theme.textSecondary} />
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                alexmitchell
              </ThemedText>
            </View>
            <View style={styles.detailItem}>
              <Feather name="map-pin" size={16} color="#FF9500" />
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                San Francisco, CA
              </ThemedText>
            </View>
            <View style={styles.detailItem}>
              <Feather name="calendar" size={16} color={theme.textSecondary} />
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                Joined Jan 2024
              </ThemedText>
            </View>
          </View>
        </Animated.View>

        {/* Action Buttons */}
        <Animated.View entering={FadeInUp.duration(500).delay(300)} style={styles.actionButtons}>
          <Pressable onPress={handleNewMemory} style={[styles.primaryButton, { backgroundColor: theme.link }]}>
            <Feather name="camera" size={20} color="#FFFFFF" />
            <ThemedText type="headline" style={styles.primaryButtonText}>
              New Meetup Memory
            </ThemedText>
          </Pressable>
          <Pressable onPress={handleInviteFriends} style={[styles.secondaryButton, { backgroundColor: theme.backgroundSecondary }]}>
            <ThemedText type="headline" style={{ color: theme.text }}>
              Invite Friends
            </ThemedText>
            <Feather name="chevron-right" size={20} color={theme.text} />
          </Pressable>
        </Animated.View>

        {/* Write Memory */}
        <Animated.View entering={FadeInUp.duration(500).delay(400)}>
          <Pressable onPress={handleWriteMemory} style={[styles.writeMemoryButton, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}>
            <Feather name="camera" size={20} color={theme.textSecondary} />
            <ThemedText type="body" style={{ color: theme.textSecondary }}>
              Write a memory from your latest meetup...
            </ThemedText>
          </Pressable>
        </Animated.View>

        {/* Meetup Memories Section */}
        <Animated.View entering={FadeInUp.duration(500).delay(500)} style={styles.memoriesSection}>
          <View style={styles.sectionHeader}>
            <ThemedText type="h3" style={styles.sectionTitle}>
              Meetup Memories
            </ThemedText>
            <Pressable onPress={() => setShowAllMemories(!showAllMemories)}>
              <Feather name="chevron-down" size={24} color={theme.textSecondary} />
            </Pressable>
          </View>
          <View style={styles.memoriesList}>
            {memories.map(renderMemoryCard)}
          </View>
        </Animated.View>
      </ScrollView>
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
  backButton: {
    padding: Spacing.xs,
  },
  headerIcons: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  iconButton: {
    padding: Spacing.xs,
    position: "relative",
  },
  notificationBadge: {
    position: "absolute",
    top: 0,
    right: 0,
    backgroundColor: "#FF3B30",
    borderRadius: 10,
    width: 20,
    height: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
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
    paddingBottom: Spacing.xl,
  },
  profileHeader: {
    height: 200,
    marginBottom: Spacing.lg,
  },
  profileOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  profileAvatar: {
    position: "relative",
  },
  avatarLarge: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#9CA3AF",
    borderWidth: 4,
    borderColor: "#FFFFFF",
  },
  verifiedBadgeLarge: {
    position: "absolute",
    bottom: 10,
    right: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#34A853",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "#FFFFFF",
  },
  profileInfo: {
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  profileName: {
    fontWeight: "700",
    marginBottom: Spacing.sm,
  },
  profileBadges: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  verifiedBadgeText: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  profileBadge: {
    padding: Spacing.xs,
  },
  profileDetails: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.lg,
  },
  detailItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  actionButtons: {
    flexDirection: "row",
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  primaryButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    ...Shadows.medium,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  secondaryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.md,
  },
  writeMemoryButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    marginBottom: Spacing.xl,
  },
  memoriesSection: {
    gap: Spacing.lg,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: {
    fontWeight: "700",
  },
  memoriesList: {
    gap: Spacing.lg,
  },
  memoryCard: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  memoryHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  memoryUserInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  memoryAvatar: {
    position: "relative",
  },
  avatarPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#9CA3AF",
  },
  verifiedBadge: {
    position: "absolute",
    bottom: -2,
    right: -2,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "#34A853",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  moreButton: {
    padding: Spacing.xs,
  },
  memoryTitle: {
    fontWeight: "600",
  },
  memoryDescription: {
    lineHeight: 20,
  },
  memoryImage: {
    height: 200,
    borderRadius: BorderRadius.md,
    overflow: "hidden",
  },
  imageOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    alignItems: "flex-end",
    padding: Spacing.md,
  },
  participantCount: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    backgroundColor: "rgba(0,0,0,0.6)",
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  countText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  memoryActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  actionLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  reactionIcons: {
    flexDirection: "row",
    alignItems: "center",
  },
  heartIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#FFE5E5",
    alignItems: "center",
    justifyContent: "center",
    marginRight: -6,
  },
  starIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#FFF5E5",
    alignItems: "center",
    justifyContent: "center",
  },
  actionRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.lg,
  },
  actionItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
});