import React from "react";
import { TouchableOpacity, ActionSheetIOS, Platform, Alert } from "react-native";
import * as ImagePicker from "expo-image-picker";

interface ProfileImagePickerProps {
  onImageSelected: (uri: string) => void;
  hasImage?: boolean;
  children: React.ReactNode;
}

export function ProfileImagePicker({ onImageSelected, hasImage = false, children }: ProfileImagePickerProps) {
  const showImagePicker = () => {
    const options = [
      "Take Photo",
      "Choose from Gallery",
      hasImage ? "Remove Photo" : null,
      "Cancel"
    ].filter(Boolean);

    const cancelButtonIndex = options.length - 1;
    const destructiveButtonIndex = hasImage ? options.length - 2 : -1;

    if (Platform.OS === "ios") {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options,
          cancelButtonIndex,
          destructiveButtonIndex: destructiveButtonIndex >= 0 ? destructiveButtonIndex : undefined,
          title: "Change Profile Picture",
        },
        (buttonIndex) => {
          if (buttonIndex === 0) {
            openCamera();
          } else if (buttonIndex === 1) {
            openGallery();
          } else if (buttonIndex === destructiveButtonIndex) {
            onImageSelected("");
          }
        }
      );
    } else {
      const alertOptions = [
        { text: "Take Photo", onPress: openCamera },
        { text: "Choose from Gallery", onPress: openGallery },
      ];
      
      if (hasImage) {
        alertOptions.push({ text: "Remove Photo", onPress: () => onImageSelected(""), style: "destructive" });
      }
      
      alertOptions.push({ text: "Cancel", style: "cancel" });

      Alert.alert("Change Profile Picture", "Select an option", alertOptions);
    }
  };

  const openCamera = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission Required", "Camera permission is needed to take photos.");
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        onImageSelected(result.assets[0].uri);
      }
    } catch (error) {
      console.error("Camera error:", error);
    }
  };

  const openGallery = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission Required", "Gallery permission is needed to select photos.");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        onImageSelected(result.assets[0].uri);
      }
    } catch (error) {
      console.error("Gallery error:", error);
    }
  };

  return (
    <TouchableOpacity onPress={showImagePicker} activeOpacity={0.8}>
      {children}
    </TouchableOpacity>
  );
}