import React, { useState } from "react";
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ActionSheetIOS,
  Platform,
} from "react-native";
import { Image } from "expo-image";
import { Feather } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";

interface EditableProfilePhotoProps {
  photoUri?: string;
  onPhotoChange: (uri: string) => void;
  size?: number;
}

export function EditableProfilePhoto({
  photoUri,
  onPhotoChange,
  size = 120,
}: EditableProfilePhotoProps) {
  const [uploading, setUploading] = useState(false);

  const showImagePicker = () => {
    const options = [
      "Take Photo",
      "Choose from Gallery",
      photoUri ? "Remove Photo" : null,
      "Cancel",
    ].filter(Boolean) as string[];

    const cancelButtonIndex = options.length - 1;
    const destructiveButtonIndex = photoUri ? options.length - 2 : -1;

    if (Platform.OS === "ios") {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options,
          cancelButtonIndex,
          destructiveButtonIndex:
            destructiveButtonIndex >= 0 ? destructiveButtonIndex : undefined,
          title: "Change Profile Photo",
        },
        (buttonIndex) => {
          if (buttonIndex === 0) {
            openCamera();
          } else if (buttonIndex === 1) {
            openGallery();
          } else if (buttonIndex === destructiveButtonIndex) {
            onPhotoChange("");
          }
        },
      );
    } else {
      const alertOptions: Array<{
        text: string;
        onPress?: () => void;
        style?: "default" | "cancel" | "destructive";
      }> = [
        {
          text: "Take Photo",
          onPress: () => {
            openCamera();
          },
        },
        {
          text: "Choose from Gallery",
          onPress: () => {
            openGallery();
          },
        },
      ];

      if (photoUri) {
        alertOptions.push({
          text: "Remove Photo",
          onPress: () => {
            onPhotoChange("");
          },
          style: "destructive",
        });
      }

      alertOptions.push({ text: "Cancel", style: "cancel" });

      Alert.alert("Change Profile Photo", "Select an option", alertOptions);
    }
  };

  const openCamera = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission Required", "Camera permission is needed.");
        return;
      }

      setUploading(true);
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        onPhotoChange(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert("Error", "Failed to take photo");
    } finally {
      setUploading(false);
    }
  };

  const openGallery = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission Required", "Gallery permission is needed.");
        return;
      }

      setUploading(true);
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        onPhotoChange(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert("Error", "Failed to select photo");
    } finally {
      setUploading(false);
    }
  };

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Image
        source={
          photoUri
            ? { uri: photoUri }
            : require("../../assets/images/avatar-default-1.png")
        }
        style={[
          styles.image,
          { width: size, height: size, borderRadius: size / 2 },
        ]}
        contentFit="cover"
      />

      <TouchableOpacity
        style={[
          styles.editButton,
          {
            width: size * 0.3,
            height: size * 0.3,
            borderRadius: (size * 0.3) / 2,
          },
        ]}
        onPress={showImagePicker}
        disabled={uploading}
      >
        {uploading ? (
          <ActivityIndicator size="small" color="#FFFFFF" />
        ) : (
          <Feather name="camera" size={size * 0.15} color="#FFFFFF" />
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "relative",
  },
  image: {
    backgroundColor: "#E0E0E0",
  },
  editButton: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: "#007AFF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
});
