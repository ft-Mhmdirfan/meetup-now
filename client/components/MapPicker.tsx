import React, { useState, useEffect } from "react";
import { StyleSheet, View, Modal, Pressable, Platform } from "react-native";
import MapView, { Marker, PROVIDER_DEFAULT } from "react-native-maps";
import { Feather } from "@expo/vector-icons";
import * as Location from "expo-location";
import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { BorderRadius, Spacing } from "@/constants/theme";

interface MapPickerProps {
  visible: boolean;
  onClose: () => void;
  onSelectLocation: (location: {
    name: string;
    latitude: number;
    longitude: number;
  }) => void;
  initialLocation?: {
    latitude: number;
    longitude: number;
  };
}

export function MapPicker({
  visible,
  onClose,
  onSelectLocation,
  initialLocation,
}: MapPickerProps) {
  const { theme } = useTheme();
  const [selectedLocation, setSelectedLocation] = useState(
    initialLocation || {
      latitude: 37.7749,
      longitude: -122.4194,
    }
  );

  useEffect(() => {
    if (visible && !initialLocation) {
      getCurrentLocation();
    }
  }, [visible]);

  const getCurrentLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === "granted") {
        const pos = await Location.getCurrentPositionAsync({});
        setSelectedLocation({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        });
      }
    } catch (error) {
      console.log("Error getting location:", error);
    }
  };

  const handleMapPress = (event: any) => {
    const { latitude, longitude } = event.nativeEvent.coordinate;
    setSelectedLocation({ latitude, longitude });
  };

  const handleConfirm = async () => {
    try {
      const address = await Location.reverseGeocodeAsync(selectedLocation);
      const locationName = address[0]
        ? `${address[0].street || ""} ${address[0].city || ""}`.trim() ||
          "Selected location"
        : "Selected location";

      onSelectLocation({
        name: locationName,
        latitude: selectedLocation.latitude,
        longitude: selectedLocation.longitude,
      });
      onClose();
    } catch (error) {
      onSelectLocation({
        name: "Selected location",
        latitude: selectedLocation.latitude,
        longitude: selectedLocation.longitude,
      });
      onClose();
    }
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
        <View style={[styles.header, { backgroundColor: theme.backgroundDefault }]}>
          <Pressable onPress={onClose} style={styles.closeButton}>
            <Feather name="x" size={24} color={theme.text} />
          </Pressable>
          <ThemedText type="h3">Choose Location</ThemedText>
          <View style={{ width: 40 }} />
        </View>

        <MapView
          style={styles.map}
          provider={PROVIDER_DEFAULT}
          initialRegion={{
            latitude: selectedLocation.latitude,
            longitude: selectedLocation.longitude,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          }}
          onPress={handleMapPress}
        >
          <Marker coordinate={selectedLocation} />
        </MapView>

        <View style={[styles.footer, { backgroundColor: theme.backgroundDefault }]}>
          <View style={styles.infoBox}>
            <Feather name="info" size={16} color={theme.textSecondary} />
            <ThemedText type="small" style={{ color: theme.textSecondary, marginLeft: 8 }}>
              Tap anywhere on the map to select a location
            </ThemedText>
          </View>
          <Button onPress={handleConfirm}>Confirm Location</Button>
        </View>
      </View>
    </Modal>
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
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    paddingTop: Platform.OS === "ios" ? 60 : Spacing.md,
  },
  closeButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  map: {
    flex: 1,
  },
  footer: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  infoBox: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
  },
});
