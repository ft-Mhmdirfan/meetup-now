import React, { useState } from "react";
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { Avatar } from "@/components/Avatar";
import { useTheme } from "@/hooks/useTheme";
import { useProfile } from "@/context/ProfileContext";

export default function EditProfileScreen({ navigation }: any) {
  const { theme } = useTheme();
  const { profileData, updateProfile } = useProfile();
  const [name, setName] = useState(profileData.name);
  const [username, setUsername] = useState(profileData.username);
  const [bio, setBio] = useState(profileData.bio);
  const [location, setLocation] = useState(profileData.location);

  const handleSave = () => {
    updateProfile({
      name,
      username,
      bio,
      location,
    });
    Alert.alert("Success", "Profile updated successfully!");
    navigation.goBack();
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.backgroundDefault }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Feather name="x" size={24} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Edit Profile</Text>
        <TouchableOpacity onPress={handleSave}>
          <Text style={[styles.saveButton, { color: "#007AFF" }]}>Save</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.content, { backgroundColor: theme.backgroundDefault }]}>
        {/* Profile Photo */}
        <View style={styles.photoSection}>
          <Avatar
            size={120}
            imageUri={profileData.profilePhoto}
            onImageChange={(uri) => updateProfile({ profilePhoto: uri })}
            editable={true}
          />
          <Text style={[styles.photoHint, { color: theme.textSecondary }]}>
            Tap to change photo
          </Text>
        </View>

        {/* Form Fields */}
        <View style={styles.form}>
          <View style={styles.field}>
            <Text style={[styles.label, { color: theme.text }]}>Name</Text>
            <TextInput
              style={[styles.input, { 
                color: theme.text, 
                backgroundColor: theme.backgroundSecondary,
                borderColor: theme.border 
              }]}
              value={name}
              onChangeText={setName}
              placeholder="Enter your name"
              placeholderTextColor={theme.textSecondary}
            />
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { color: theme.text }]}>Username</Text>
            <TextInput
              style={[styles.input, { 
                color: theme.text, 
                backgroundColor: theme.backgroundSecondary,
                borderColor: theme.border 
              }]}
              value={username}
              onChangeText={setUsername}
              placeholder="Enter username"
              placeholderTextColor={theme.textSecondary}
            />
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { color: theme.text }]}>Bio</Text>
            <TextInput
              style={[styles.textArea, { 
                color: theme.text, 
                backgroundColor: theme.backgroundSecondary,
                borderColor: theme.border 
              }]}
              value={bio}
              onChangeText={setBio}
              placeholder="Tell us about yourself"
              placeholderTextColor={theme.textSecondary}
              multiline
              numberOfLines={4}
            />
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { color: theme.text }]}>Location</Text>
            <TextInput
              style={[styles.input, { 
                color: theme.text, 
                backgroundColor: theme.backgroundSecondary,
                borderColor: theme.border 
              }]}
              value={location}
              onChangeText={setLocation}
              placeholder="Enter your location"
              placeholderTextColor={theme.textSecondary}
            />
          </View>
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
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    paddingTop: 50,
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
  },
  saveButton: {
    fontSize: 16,
    fontWeight: "600",
  },
  content: {
    flex: 1,
    padding: 20,
  },
  photoSection: {
    alignItems: "center",
    marginBottom: 32,
  },
  photoHint: {
    marginTop: 8,
    fontSize: 14,
  },
  form: {
    gap: 20,
  },
  field: {
    gap: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: "500",
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
  },
  textArea: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    minHeight: 100,
    textAlignVertical: "top",
  },
});