import React from "react";
import { StyleSheet, View } from "react-native";
import MapView, { Marker, PROVIDER_DEFAULT } from "react-native-maps";
import { Feather } from "@expo/vector-icons";
import { Meetup } from "@/lib/storage";

interface MeetupMapViewProps {
  meetups: Meetup[];
  onMarkerPress?: (meetup: Meetup) => void;
}

export function MeetupMapView({ meetups, onMarkerPress }: MeetupMapViewProps) {
  const validMeetups = meetups.filter(
    (m) => m.location?.latitude && m.location?.longitude
  );

  if (validMeetups.length === 0) {
    return null;
  }

  const initialRegion = {
    latitude: validMeetups[0].location.latitude,
    longitude: validMeetups[0].location.longitude,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  };

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        provider={PROVIDER_DEFAULT}
        initialRegion={initialRegion}
      >
        {validMeetups.map((meetup) => (
          <Marker
            key={meetup.id}
            coordinate={{
              latitude: meetup.location.latitude,
              longitude: meetup.location.longitude,
            }}
            title={meetup.title || "Meetup"}
            description={meetup.location.name}
            onPress={() => onMarkerPress?.(meetup)}
          >
            <View style={styles.markerContainer}>
              <View style={styles.marker}>
                <Feather name="users" size={16} color="#FFFFFF" />
              </View>
            </View>
          </Marker>
        ))}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 200,
    marginBottom: 16,
    borderRadius: 12,
    overflow: "hidden",
  },
  map: {
    flex: 1,
  },
  markerContainer: {
    alignItems: "center",
  },
  marker: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#5B8CFF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
});
