import { useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const PROFILE_PHOTO_KEY = "profile_photo_uri";

export function useProfilePhotoState() {
  const [photoUri, setPhotoUri] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPhotoUri();
  }, []);

  const loadPhotoUri = async () => {
    try {
      const savedUri = await AsyncStorage.getItem(PROFILE_PHOTO_KEY);
      if (savedUri) {
        setPhotoUri(savedUri);
      }
    } catch (error) {
      console.error("Error loading profile photo:", error);
    } finally {
      setLoading(false);
    }
  };

  const updatePhotoUri = async (uri: string) => {
    try {
      console.log("Updating photo URI:", uri); // Debug log
      setPhotoUri(uri);
      if (uri) {
        await AsyncStorage.setItem(PROFILE_PHOTO_KEY, uri);
      } else {
        await AsyncStorage.removeItem(PROFILE_PHOTO_KEY);
      }
    } catch (error) {
      console.error("Error saving profile photo:", error);
    }
  };

  return {
    photoUri,
    loading,
    updatePhotoUri,
  };
}