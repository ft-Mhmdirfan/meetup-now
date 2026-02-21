import React, { useState } from "react";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { Avatar } from "@/components/Avatar";
import { useTheme } from "@/hooks/useTheme";
import { useProfile } from "@/context/ProfileContext";

export default function NewProfileScreen({ navigation }: any) {
  const { theme } = useTheme();
  const { profileData, updateProfile } = useProfile();

  const handleEditProfile = () => {
    navigation.navigate("EditProfile");
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      {/* Profile Photo */}
      <View style={styles.photoSection}>
        <Avatar
          size={100}
          imageUri={profileData.profilePhoto}
          onImageChange={(uri) => updateProfile({ profilePhoto: uri })}
          editable={true}
          showCheckmark={profileData.isVerified}
        />
      </View>

      {/* Name & Info */}
      <View style={styles.infoSection}>
        <Text style={[styles.name, { color: theme.text }]}>{profileData.name}</Text>
        <Text style={[styles.location, { color: theme.textSecondary }]}>{profileData.location}</Text>
      </View>

      {/* Stats */}
      <View style={styles.statsSection}>
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: theme.text }]}>{profileData.meetups}</Text>
          <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Meetups</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: theme.text }]}>{profileData.friends}</Text>
          <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Friends</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: theme.text }]}>{profileData.reputation}</Text>
          <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Points</Text>
        </View>
      </View>

      {/* Bio */}
      <View style={styles.bioSection}>
        <Text style={[styles.bio, { color: theme.text }]}>{profileData.bio}</Text>
      </View>

      {/* Edit Button */}
      <TouchableOpacity 
        style={[styles.editButton, { backgroundColor: "#007AFF" }]}
        onPress={handleEditProfile}
      >
        <Feather name="edit" size={16} color="#FFFFFF" />
        <Text style={styles.editButtonText}>Edit Profile</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  photoSection: {
    alignItems: "center",
    marginTop: 20,
    marginBottom: 15,
  },
  infoSection: {
    alignItems: "center",
    marginBottom: 20,
  },
  name: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 5,
  },
  location: {
    fontSize: 16,
  },
  statsSection: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 20,
    paddingVertical: 15,
  },
  statItem: {
    alignItems: "center",
  },
  statNumber: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 3,
  },
  statLabel: {
    fontSize: 14,
  },
  bioSection: {
    marginBottom: 20,
  },
  bio: {
    fontSize: 16,
    lineHeight: 22,
    textAlign: "center",
  },
  editButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  editButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
});