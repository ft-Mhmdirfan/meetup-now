import React from "react";
import { StyleSheet, View, ViewStyle } from "react-native";
import { Image } from "expo-image";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "@/hooks/useTheme";
import { BorderRadius } from "@/constants/theme";

interface AvatarProps {
  avatarIndex?: number;
  size?: number;
  style?: ViewStyle;
  showCheckmark?: boolean;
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
}: AvatarProps) {
  const { theme } = useTheme();
  const imageIndex = avatarIndex % avatarImages.length;

  return (
    <View style={[styles.container, { width: size, height: size }, style]}>
      <Image
        source={avatarImages[imageIndex]}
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
      {showCheckmark ? (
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
      ) : null}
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
  checkmark: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
});
