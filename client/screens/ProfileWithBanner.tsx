import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Alert,
  AlertButton,
  FlatList,
  Dimensions,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { Avatar } from "@/components/Avatar";
import { useTheme } from "@/hooks/useTheme";
import { useProfile } from "@/context/ProfileContext";
import * as ImagePicker from "expo-image-picker";

const { width } = Dimensions.get('window');

export default function ProfileWithBanner({ navigation }: any) {
  const { theme } = useTheme();
  const { profileData, updateProfile } = useProfile();
  const [stats, setStats] = useState({
    meetupsCount: 0,
    friendsCount: 0,
  });
  const [activeTab, setActiveTab] = useState('Posts');
  const [posts, setPosts] = useState([]);
  const [taggedPosts, setTaggedPosts] = useState([]);

  useEffect(() => {
    // Load real-time stats
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      // TODO: Replace with actual Firebase queries
      setStats({
        meetupsCount: 0,
        friendsCount: 0,
      });
      // Load posts and tagged posts
      setPosts([]); // await getUserPosts(userId)
      setTaggedPosts([]); // await getTaggedPosts(userId)
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const renderPostItem = ({ item, index }: { item: any; index: number }) => {
    const imageSize = (width - 60) / 3;
    return (
      <View style={[styles.postItem, { width: imageSize, height: imageSize }]}>
        <View style={[styles.emptyPost, { backgroundColor: theme.border }]}>
          <Feather name="image" size={24} color={theme.textSecondary} />
        </View>
      </View>
    );
  };

  const handleEditProfile = () => {
    navigation.navigate("EditProfile");
  };

  const handleBannerPress = () => {
    const alertButtons: AlertButton[] = [
      { text: "Take Photo", onPress: () => void openCamera() },
      { text: "Choose from Gallery", onPress: () => void openGallery() },
    ];

    if (profileData.bannerImage) {
      alertButtons.push({
        text: "Remove Banner",
        onPress: () => updateProfile({ bannerImage: "" }),
        style: "destructive" as const,
      });
    }

    alertButtons.push({ text: "Cancel", style: "cancel" as const });

    Alert.alert("Change Banner", "Choose an option", alertButtons);
  };

  const openCamera = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission needed", "Camera permission is required");
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.8,
      });

      if (!result.canceled && result.assets?.[0]) {
        updateProfile({ bannerImage: result.assets[0].uri });
      }
    } catch (error) {
      Alert.alert("Error", "Failed to take photo");
    }
  };

  const openGallery = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission needed", "Gallery permission is required");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.8,
      });

      if (!result.canceled && result.assets?.[0]) {
        updateProfile({ bannerImage: result.assets[0].uri });
      }
    } catch (error) {
      Alert.alert("Error", "Failed to select photo");
    }
  };

  const openPostCamera = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission needed", "Camera permission is required");
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets?.[0]) {
        console.log("Post photo taken:", result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert("Error", "Failed to take photo");
    }
  };

  const openPostGallery = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission needed", "Gallery permission is required");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets?.[0]) {
        console.log("Post photo selected:", result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert("Error", "Failed to select photo");
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      {/* Header with 3-dot menu */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.postButton}
          onPress={() => {
            Alert.alert(
              "Create Post",
              "Choose post type",
              [
                { text: "Photo Post", onPress: () => void openPostCamera() },
                { text: "Gallery Post", onPress: () => void openPostGallery() },
                { text: "Text Post", onPress: () => console.log("Text post") },
                { text: "Cancel", style: "cancel" }
              ]
            );
          }}
        >
          <Feather name="plus" size={24} color={theme.text} />
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.menuButton}
          onPress={() => {
            Alert.alert(
              "Profile Options",
              "Choose an option",
              [
                { text: "Edit Profile", onPress: handleEditProfile },
                { text: "Settings", onPress: () => console.log("Settings") },
                { text: "Cancel", style: "cancel" }
              ]
            );
          }}
        >
          <Feather name="more-vertical" size={24} color={theme.text} />
        </TouchableOpacity>
      </View>

      {/* Banner */}
      <TouchableOpacity onPress={handleBannerPress} style={styles.bannerContainer}>
        {profileData.bannerImage ? (
          <Image
            source={{ uri: profileData.bannerImage }}
            style={styles.bannerImage}
            contentFit="cover"
          />
        ) : (
          <View style={[styles.bannerPlaceholder, { backgroundColor: "#4A90E2" }]}>
            <Feather name="camera" size={24} color="#FFFFFF" />
            <Text style={styles.bannerText}>Add Banner</Text>
          </View>
        )}
        <View style={styles.bannerEditIcon}>
          <Feather name="edit-3" size={16} color="#FFFFFF" />
        </View>
      </TouchableOpacity>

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
        <View style={[styles.statItem, { borderColor: theme.border }]}>
          <Text style={[styles.statNumber, { color: theme.text }]}>{stats.meetupsCount}</Text>
          <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Meetups</Text>
        </View>
        <View style={[styles.statItem, { borderColor: theme.border }]}>
          <Text style={[styles.statNumber, { color: theme.text }]}>{stats.friendsCount}</Text>
          <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Friends</Text>
        </View>
      </View>

      {/* Bio */}
      <View style={styles.bioSection}>
        <Text style={[styles.bio, { color: theme.text }]}>{profileData.bio}</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'Posts' && styles.activeTab]}
          onPress={() => setActiveTab('Posts')}
        >
          <Text style={[styles.tabText, { color: activeTab === 'Posts' ? theme.text : theme.textSecondary }]}>Posts</Text>
          {activeTab === 'Posts' && <View style={[styles.tabIndicator, { backgroundColor: theme.text }]} />}
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'Tagged' && styles.activeTab]}
          onPress={() => setActiveTab('Tagged')}
        >
          <Text style={[styles.tabText, { color: activeTab === 'Tagged' ? theme.text : theme.textSecondary }]}>Tagged</Text>
          {activeTab === 'Tagged' && <View style={[styles.tabIndicator, { backgroundColor: theme.text }]} />}
        </TouchableOpacity>
      </View>

      {/* Content */}
      <View style={styles.contentContainer}>
        {activeTab === 'Posts' ? (
          posts.length > 0 ? (
            <FlatList
              data={posts}
              renderItem={renderPostItem}
              numColumns={3}
              scrollEnabled={false}
              contentContainerStyle={styles.postsGrid}
            />
          ) : (
            <View style={styles.emptyState}>
              <Feather name="camera" size={48} color={theme.textSecondary} />
              <Text style={[styles.emptyText, { color: theme.textSecondary }]}>No posts yet</Text>
            </View>
          )
        ) : (
          taggedPosts.length > 0 ? (
            <FlatList
              data={taggedPosts}
              renderItem={renderPostItem}
              numColumns={3}
              scrollEnabled={false}
              contentContainerStyle={styles.postsGrid}
            />
          ) : (
            <View style={styles.emptyState}>
              <Feather name="tag" size={48} color={theme.textSecondary} />
              <Text style={[styles.emptyText, { color: theme.textSecondary }]}>No tagged posts</Text>
            </View>
          )
        )}
      </View>


    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  bannerContainer: {
    position: "relative",
    height: 150,
  },
  bannerImage: {
    width: "100%",
    height: 150,
  },
  bannerPlaceholder: {
    width: "100%",
    height: 150,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  bannerText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "500",
  },
  bannerEditIcon: {
    position: "absolute",
    bottom: 10,
    right: 10,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    borderRadius: 20,
    padding: 8,
  },
  photoSection: {
    alignItems: "center",
    marginTop: -50,
    marginBottom: 15,
    zIndex: 1,
  },
  infoSection: {
    alignItems: "center",
    marginBottom: 20,
    paddingHorizontal: 20,
  },
  name: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 5,
  },
  location: {
    fontSize: 16,
  },
  bioSection: {
    marginBottom: 15,
    paddingHorizontal: 20,
  },
  bio: {
    fontSize: 14,
    lineHeight: 18,
    textAlign: "center",
    maxHeight: 36,
    overflow: "hidden",
  },
  editButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
    marginHorizontal: 20,
  },
  editButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  statsSection: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 20,
    marginBottom: 15,
    paddingHorizontal: 20,
  },
  statItem: {
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    minWidth: 60,
  },
  statNumber: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: "500",
  },
  tabsContainer: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
    marginBottom: 15,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    position: "relative",
  },
  activeTab: {},
  tabText: {
    fontSize: 14,
    fontWeight: "600",
  },
  tabIndicator: {
    position: "absolute",
    bottom: 0,
    height: 2,
    width: "100%",
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  postsGrid: {
    gap: 2,
  },
  postItem: {
    marginRight: 2,
    marginBottom: 2,
  },
  emptyPost: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 4,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    marginTop: 12,
  },
  header: {
    position: "absolute",
    top: 40,
    left: 20,
    right: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    zIndex: 10,
  },
  postButton: {
    backgroundColor: "rgba(0, 0, 0, 0.3)",
    borderRadius: 20,
    padding: 8,
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  menuButton: {
    backgroundColor: "rgba(0, 0, 0, 0.3)",
    borderRadius: 20,
    padding: 8,
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
});