import React, { useState } from "react";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Alert,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { Avatar } from "@/components/Avatar";
import { useTheme } from "@/hooks/useTheme";
import { useProfile } from "@/context/ProfileContext";

interface ProfileData {
  name: string;
  username: string;
  location: string;
  joinDate: string;
  meetups: number;
  friends: number;
  reputation: number;
  bio: string;
  interests: string[];
  isVerified: boolean;
}

export default function NewProfileScreen({ navigation }: any) {
  const { theme } = useTheme();
  const { profileData, updateProfile } = useProfile();
  const [activeTab, setActiveTab] = useState<"Meetups" | "Friends" | "Badges">("Meetups");

  const handleEditProfile = () => {
    navigation.navigate("EditProfile");
  };

  const handleInviteFriends = () => {
    Alert.alert("Invite Friends", "Open invite friends functionality");
  };

  const handleMeetupsPress = () => {
    Alert.alert("Total Meetups", `You have attended ${profileData.meetups} meetups`);
  };

  const handleFriendsPress = () => {
    Alert.alert("Friends", `You have ${profileData.friends} friends`);
  };

  const handleReputationPress = () => {
    Alert.alert("Reputation", `Your reputation score is ${profileData.reputation}`);
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      {/* Header with background */}
      <View style={styles.header}>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.backButton}>
            <Feather name="arrow-left" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.headerRight}>
            <TouchableOpacity style={styles.notificationButton}>
              <Feather name="bell" size={24} color="#FFFFFF" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.menuButton}>
              <Feather name="more-horizontal" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
        
        {/* Profile Photo */}
        <View style={styles.profilePhotoContainer}>
          <Avatar
            size={120}
            imageUri={profileData.profilePhoto}
            onImageChange={(uri) => updateProfile({ profilePhoto: uri })}
            editable={true}
            showCheckmark={profileData.isVerified}
          />
        </View>
      </View>

      {/* Profile Info */}
      <View style={[styles.profileInfo, { backgroundColor: theme.backgroundDefault }]}>
        <Text style={[styles.name, { color: theme.text }]}>{profileData.name}</Text>
        <View style={styles.verifiedRow}>
          <Feather name="check-circle" size={16} color="#4CAF50" />
          <Text style={[styles.verified, { color: "#4CAF50" }]}>Verified</Text>
        </View>
        
        <View style={styles.locationRow}>
          <Feather name="map-pin" size={14} color={theme.textSecondary} />
          <Text style={[styles.username, { color: theme.textSecondary }]}>{profileData.username}</Text>
          <Feather name="map-pin" size={14} color={theme.textSecondary} />
          <Text style={[styles.location, { color: theme.textSecondary }]}>{profileData.location}</Text>
          <Feather name="calendar" size={14} color={theme.textSecondary} />
          <Text style={[styles.joinDate, { color: theme.textSecondary }]}>Joined {profileData.joinDate}</Text>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <TouchableOpacity 
            style={[styles.statCard, { backgroundColor: "#FF9500" }]}
            onPress={handleMeetupsPress}
          >
            <Text style={styles.statNumber}>{profileData.meetups}</Text>
            <Text style={styles.statLabel}>Meetups</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.statCard, { backgroundColor: "#007AFF" }]}
            onPress={handleFriendsPress}
          >
            <Feather name="users" size={16} color="#FFFFFF" />
            <Text style={styles.statNumber}>{profileData.friends}</Text>
            <Text style={styles.statLabel}>Friends</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.statCard, { backgroundColor: "#34C759" }]}
            onPress={handleReputationPress}
          >
            <Feather name="star" size={16} color="#FFFFFF" />
            <Text style={styles.statNumber}>{profileData.reputation}</Text>
            <Text style={styles.statLabel}>Reputation</Text>
          </TouchableOpacity>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity 
            style={[styles.editButton, { backgroundColor: "#007AFF" }]}
            onPress={handleEditProfile}
          >
            <Feather name="edit" size={16} color="#FFFFFF" />
            <Text style={styles.editButtonText}>Edit Profile</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.inviteButton, { backgroundColor: theme.backgroundSecondary }]}
            onPress={handleInviteFriends}
          >
            <Feather name="user-plus" size={16} color={theme.text} />
            <Text style={[styles.inviteButtonText, { color: theme.text }]}>Invite Friends</Text>
            <Feather name="chevron-right" size={16} color={theme.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Bio */}
        <Text style={[styles.bio, { color: theme.text }]}>{profileData.bio}</Text>

        {/* Interests */}
        <View style={styles.interests}>
          {profileData.interests.map((interest, index) => (
            <View key={index} style={[styles.interestTag, { backgroundColor: theme.backgroundSecondary }]}>
              <Text style={[styles.interestText, { color: theme.text }]}>{interest}</Text>
            </View>
          ))}
        </View>

        {/* Tabs */}
        <View style={styles.tabs}>
          {["Meetups", "Friends", "Badges"].map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[
                styles.tab,
                activeTab === tab && styles.activeTab,
              ]}
              onPress={() => setActiveTab(tab as any)}
            >
              <Text
                style={[
                  styles.tabText,
                  { color: activeTab === tab ? "#007AFF" : theme.textSecondary },
                ]}
              >
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity style={styles.viewAllButton}>
            <Text style={[styles.viewAllText, { color: "#007AFF" }]}>View All</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    height: 200,
    backgroundColor: "#4A90E2",
    position: "relative",
  },
  headerActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 50,
    paddingHorizontal: 20,
  },
  backButton: {
    padding: 8,
  },
  headerRight: {
    flexDirection: "row",
    gap: 16,
  },
  notificationButton: {
    padding: 8,
  },
  menuButton: {
    padding: 8,
  },
  profilePhotoContainer: {
    position: "absolute",
    bottom: -60,
    alignSelf: "center",
  },
  profileInfo: {
    marginTop: 70,
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  name: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 8,
  },
  verifiedRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    marginBottom: 12,
  },
  verified: {
    fontSize: 16,
    fontWeight: "500",
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginBottom: 20,
  },
  username: {
    fontSize: 14,
  },
  location: {
    fontSize: 14,
  },
  joinDate: {
    fontSize: 14,
  },
  statsRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    gap: 4,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  statLabel: {
    fontSize: 12,
    color: "#FFFFFF",
    opacity: 0.9,
  },
  actionButtons: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 20,
  },
  editButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 16,
    borderRadius: 12,
  },
  editButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  inviteButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    borderRadius: 12,
  },
  inviteButtonText: {
    fontSize: 16,
    fontWeight: "500",
    flex: 1,
    marginLeft: 8,
  },
  bio: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 16,
    textAlign: "center",
  },
  interests: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 24,
    justifyContent: "center",
  },
  interestTag: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  interestText: {
    fontSize: 14,
    fontWeight: "500",
  },
  tabs: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
  },
  tab: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  activeTab: {
    borderBottomColor: "#007AFF",
  },
  tabText: {
    fontSize: 16,
    fontWeight: "500",
  },
  viewAllButton: {
    marginLeft: "auto",
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  viewAllText: {
    fontSize: 16,
    fontWeight: "500",
  },
});