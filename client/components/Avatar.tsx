import React from "react";
import {
  StyleSheet,
  View,
  ViewStyle,
  TouchableOpacity,
  Alert,
  AlertButton,
} from "react-native";
import { Image } from "expo-image";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "@/hooks/useTheme";
import * as ImagePicker from "expo-image-picker";

interface AvatarProps {
  avatarIndex?: number;
  size?: number;
  style?: ViewStyle;
  showCheckmark?: boolean;
  imageUri?: string;
  onImageChange?: (uri: string) => void;
  editable?: boolean;
}

const avatarImages = [
  require("../../assets/images/avatar-default-1.png"),
  require("../../assets/images/avatar-default-2.png"),
];

export function Avatar({
  avatarIndex = 0,
  size = 48,
  style,
  showCheckmark = false,
  imageUri,
  onImageChange,
  editable = false,
}: AvatarProps) {
  const { theme } = useTheme();
  const imageIndex = avatarIndex % avatarImages.length;
  const imageSource = imageUri ? { uri: imageUri } : null;

  const handlePress = () => {
    if (!editable || !onImageChange) return;

    const alertButtons: AlertButton[] = [
      { text: "Take Photo", onPress: () => void openCamera() },
      { text: "Choose from Gallery", onPress: () => void openGallery() },
    ];

    if (imageUri) {
      alertButtons.push({
        text: "Remove Photo",
        onPress: () => onImageChange(""),
        style: "destructive" as const,
      });
    }

    alertButtons.push({ text: "Cancel", style: "cancel" as const });

    Alert.alert("Change Profile Photo", "Choose an option", alertButtons);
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
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets?.[0] && onImageChange) {
        onImageChange(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert("Error", "Failed to take photo");
    }
  };

  const openGallery = async () => {
    try {
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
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
      if (!result.canceled && result.assets?.[0] && onImageChange) {
        onImageChange(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert("Error", "Failed to select photo");
    }
  };

  const AvatarContent = (
    <View style={[styles.container, { width: size, height: size }, style]}>
      {imageSource ? (
        <Image
          source={imageSource}
          style={{
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: "#E0E0E0",
          }}
          contentFit="cover"
        />
      ) : (
        <View
          style={{
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: "#E0E0E0",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Feather name="user" size={size * 0.4} color="#999" />
        </View>
      )}
      {editable && (
        <View
          style={[
            styles.editButton,
            {
              width: size * 0.25,
              height: size * 0.25,
              borderRadius: (size * 0.25) / 2,
            },
          ]}
        >
          <Feather name="edit-3" size={size * 0.12} color="#FFFFFF" />
        </View>
      )}
      {showCheckmark && (
        <View
          style={[
            styles.checkmark,
            {
              backgroundColor: theme.success,
              width: size * 0.35,
              height: size * 0.35,
              borderRadius: (size * 0.35) / 2,
              right: -2,
              bottom: -2,
            },
          ]}
        >
          <Feather name="check" size={size * 0.2} color="#FFFFFF" />
        </View>
      )}
    </View>
  );

  return editable ? (
    <TouchableOpacity onPress={handlePress} activeOpacity={0.8}>
      {AvatarContent}
    </TouchableOpacity>
  ) : (
    AvatarContent
  );
}

const styles = StyleSheet.create({
  container: {
    position: "relative",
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
  },
  checkmark: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
});
