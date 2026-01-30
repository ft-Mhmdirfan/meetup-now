import React from "react";
import { StyleSheet, View, ViewStyle, TouchableOpacity } from "react-native";
import { Image } from "expo-image";
import { Feather } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useTheme } from "@/hooks/useTheme";
import { BorderRadius } from "@/constants/theme";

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

  const pickImage = async () => {
    if (!editable || !onImageChange) return;

    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      alert('Sorry, we need camera roll permissions to make this work!');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      onImageChange(result.assets[0].uri);
    }
  };

  const imageSource = imageUri ? { uri: imageUri } : avatarImages[imageIndex];

  const AvatarContent = (
    <View style={[styles.container, { width: size, height: size }, style]}>
      <Image
        source={imageSource}
        style={[
          styles.image,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
          },
        ]}
        contentFit="cover"
      />
      {editable && (
        <View
          style={[
            styles.editIcon,
            {
              width: size * 0.3,
              height: size * 0.3,
              borderRadius: (size * 0.3) / 2,
              right: 0,
              bottom: 0,
            },
          ]}
        >
          <Feather name="camera" size={size * 0.15} color="#FFFFFF" />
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
    <TouchableOpacity onPress={pickImage} activeOpacity={0.8}>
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
  image: {
    backgroundColor: "#E0E0E0",
  },
  checkmark: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  editIcon: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#007AFF",
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
});
