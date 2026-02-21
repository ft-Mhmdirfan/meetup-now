import React from "react";
import { View, StyleSheet } from "react-native";
import { Image } from "expo-image";
import { FirebaseProfilePhoto } from "./FirebaseProfilePhoto";
import { useProfilePhoto } from "../hooks/useProfilePhoto";

export function ProfilePhotoExample() {
  const { photoURL, loading } = useProfilePhoto();

  const handlePhotoUpdated = (url: string) => {
    // This will be called when photo is uploaded
    // The hook will automatically update photoURL via Firestore listener
    console.log("Photo updated:", url);
  };

  if (loading) {
    return <View style={styles.placeholder} />;
  }

  return (
    <FirebaseProfilePhoto onPhotoUpdated={handlePhotoUpdated}>
      <Image
        source={
          photoURL 
            ? { uri: photoURL }
            : require("../../assets/images/avatar-default-1.png")
        }
        style={styles.profileImage}
        contentFit="cover"
      />
    </FirebaseProfilePhoto>
  );
}

const styles = StyleSheet.create({
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#E0E0E0",
  },
  placeholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#E0E0E0",
  },
});