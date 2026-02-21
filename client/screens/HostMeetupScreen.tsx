import React, { useMemo, useState } from "react";
import {
  Alert,
  ActionSheetIOS,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
  Switch,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import Slider from "@react-native-community/slider";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Linking from "expo-linking";
import * as Location from "expo-location";

import { useTheme } from "@/hooks/useTheme";
import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { MapPicker } from "@/components/MapPicker";
import { BorderRadius, Shadows, Spacing, Typography } from "@/constants/theme";
import { useAuth } from "@/context/SupabaseAuthContext";

type Category =
  | "Coffee"
  | "Walk"
  | "Food"
  | "Games"
  | "Study"
  | "Networking";

const categories: Category[] = [
  "Coffee",
  "Walk",
  "Food",
  "Games",
  "Study",
  "Networking",
];

export default function HostMeetupScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const [title, setTitle] = useState("Sunset coffee & chats");
  const [category, setCategory] = useState<Category>("Coffee");
  const [location, setLocation] = useState<{
    name: string;
    distance: string;
    note: string;
    lat?: number;
    lon?: number;
  } | null>({
    name: "Blue Bottle Coffee, Mission",
    distance: "0.6 mi away",
    note: "Busy, well-lit corner tables",
    lat: 37.7679,
    lon: -122.4215,
  });
  const [dateChoice, setDateChoice] = useState<"Today" | "Tomorrow" | "Weekend">(
    "Today",
  );
  const [timeChoice, setTimeChoice] = useState("6:30 PM");
  const [groupSize, setGroupSize] = useState(5);
  const [description, setDescription] = useState(
    "Grab a latte, talk side projects, no pressure.",
  );
  const [isPrivate, setIsPrivate] = useState(false);
  const [autoMatch, setAutoMatch] = useState(true);
  const [isLive, setIsLive] = useState(false);
  const [showMapPicker, setShowMapPicker] = useState(false);

  const groupSizeLabel = useMemo(
    () => `${groupSize} people`,
    [groupSize],
  );

  const handleChooseLocation = () => {
    setShowMapPicker(true);
  };

  const handleMapLocationSelect = (mapLocation: {
    name: string;
    latitude: number;
    longitude: number;
  }) => {
    setLocation({
      name: mapLocation.name,
      distance: "Selected on map",
      note: "Custom location",
      lat: mapLocation.latitude,
      lon: mapLocation.longitude,
    });
  };

  const handleOpenMap = () => {
    if (!location) {
      Alert.alert("Select a location first", "Tap Choose Location to pick one.");
      return;
    }

    if (location.lat && location.lon) {
      const query = Platform.select({
        ios: `http://maps.apple.com/?ll=${location.lat},${location.lon}&q=${encodeURIComponent(location.name)}`,
        android: `geo:${location.lat},${location.lon}?q=${location.lat},${location.lon}(${encodeURIComponent(location.name)})`,
        default: `https://www.google.com/maps/search/?api=1&query=${location.lat},${location.lon}`,
      });
      if (query) {
        Linking.openURL(query);
      }
    } else {
      const query = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location.name)}`;
      Linking.openURL(query);
    }
  };

  const handleUseCurrentLocation = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission needed", "Location access helps us suggest nearby spots.");
      return;
    }
    const pos = await Location.getCurrentPositionAsync({});
    const address = await Location.reverseGeocodeAsync({
      latitude: pos.coords.latitude,
      longitude: pos.coords.longitude,
    });
    const locationName = address[0] 
      ? `${address[0].street || ''} ${address[0].city || ''}`.trim() || "Current location"
      : "Current location";
    setLocation({
      name: locationName,
      distance: "You are here",
      note: "Real-time location",
      lat: pos.coords.latitude,
      lon: pos.coords.longitude,
    });
  };

  const handleCreate = async () => {
    if (!location) {
      Alert.alert("Location required", "Please choose a location for your meetup.");
      return;
    }
    
    try {
      setIsLive(true);
      
      if (!user) {
        Alert.alert("Error", "Please log in to create an event.");
        setIsLive(false);
        return;
      }

      // Create event using Supabase
      const { supabaseEventsService } = await import("@/lib/supabaseEventsService");
      
      await supabaseEventsService.createEvent({
        title,
        description,
        date: dateChoice,
        time: timeChoice,
        location: location.name,
        category,
        groupSize,
        hostId: user.id,
        hostName: user.displayName || user.email || 'User',
      });

      // Also save to local storage for backward compatibility
      const { generateId, saveMeetup } = await import("@/lib/storage");
      const newMeetup = {
        id: generateId(),
        status: "active" as const,
        title,
        category,
        description,
        members: [{
          id: user.id,
          displayName: user.displayName || user.email || 'User',
          avatarIndex: 0,
          hasArrived: false,
        }],
        location: {
          name: location.name,
          address: location.note,
          latitude: location.lat || 0,
          longitude: location.lon || 0,
        },
        scheduledTime: `${dateChoice} at ${timeChoice}`,
        groupSize,
        isPrivate,
        autoMatch,
        createdAt: new Date().toISOString(),
        createdBy: user.id,
      };
      
      await saveMeetup(newMeetup);
      
      Alert.alert(
        "Your meetup is live!",
        "We shared it with nearby members. Check the Events tab to see real-time updates!",
        [
          {
            text: "OK",
            onPress: () => {
              setIsLive(false);
              // Reset form or navigate
            },
          },
        ]
      );
    } catch (error) {
      console.error("Error creating event:", error);
      Alert.alert("Error", "Failed to create event. Please try again.");
      setIsLive(false);
    }
  };

  return (
    <View style={[styles.screen, { backgroundColor: theme.backgroundRoot }]}>
      <MapPicker
        visible={showMapPicker}
        onClose={() => setShowMapPicker(false)}
        onSelectLocation={handleMapLocationSelect}
        initialLocation={
          location?.lat && location?.lon
            ? { latitude: location.lat, longitude: location.lon }
            : undefined
        }
      />
      <KeyboardAvoidingView
        behavior={Platform.select({ ios: "padding", android: undefined })}
        style={styles.flex}
        keyboardVerticalOffset={Platform.select({ ios: 72, android: 0 })}
      >
        <ScrollView
          contentContainerStyle={[
            styles.content,
            { paddingBottom: Spacing["3xl"] + insets.bottom + 96 },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <LinearGradient
            colors={["#5B8CFF", "#7C5BFF"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroCard}
          >
            <View style={styles.heroHeaderRow}>
              <ThemedText
                type="h1"
                style={[styles.heroTitle, { color: "#FFFFFF" }]}
              >
                Host a Meetup
              </ThemedText>
              <View style={styles.heroChip}>
                <Feather name="zap" size={16} color="#FFFFFF" />
                <ThemedText
                  type="small"
                  style={{ color: "#FFFFFF", marginLeft: 6 }}
                >
                  under 30s to publish
                </ThemedText>
              </View>
            </View>
            <ThemedText
              type="body"
              style={[styles.heroSubtitle, { color: "#E9E8FF" }]}
            >
              One screen, quick inputs, public-safe spots only.
            </ThemedText>
            <View style={styles.heroRow}>
              <HeroStat
                icon="map-pin"
                label="Public place"
                value={location?.name ?? "Pick a spot"}
              />
              <HeroStat
                icon="users"
                label="Group size"
                value={`${groupSize} ppl`}
              />
            </View>
          </LinearGradient>

          <Card title="Event basics" icon="edit-3">
            <LabeledField label="Event name">
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="Name your meetup"
                placeholderTextColor={theme.textSecondary}
                style={[
                  styles.input,
                  {
                    backgroundColor: theme.backgroundSecondary,
                    color: theme.text,
                    borderColor: theme.border,
                  },
                ]}
              />
            </LabeledField>

            <LabeledField label="Category">
              <View style={styles.chipsRow}>
                {categories.map((item) => {
                  const isActive = item === category;
                  return (
                    <Pressable
                      key={item}
                      onPress={() => setCategory(item)}
                      style={[
                        styles.chip,
                        {
                          backgroundColor: isActive
                            ? "transparent"
                            : theme.backgroundSecondary,
                          borderColor: isActive ? "transparent" : theme.border,
                        },
                      ]}
                    >
                      {isActive ? (
                        <LinearGradient
                          colors={["#5B8CFF", "#7C5BFF"]}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 1 }}
                          style={styles.chipGradient}
                        >
                          <ThemedText
                            type="small"
                            style={[styles.chipText, { color: "#FFFFFF" }]}
                          >
                            {item}
                          </ThemedText>
                        </LinearGradient>
                      ) : (
                        <ThemedText type="small" style={styles.chipText}>
                          {item}
                        </ThemedText>
                      )}
                    </Pressable>
                  );
                })}
              </View>
            </LabeledField>
          </Card>

          <Card title="Location" icon="map-pin">
            <Pressable
              style={[
                styles.mapPreview,
                {
                  backgroundColor: theme.backgroundSecondary,
                  borderColor: theme.border,
                },
              ]}
              onPress={handleChooseLocation}
            >
              <LinearGradient
                colors={["#E6ECFF", "#EDE6FF"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.mapGradient}
              >
                <Feather name="navigation" size={24} color="#5B8CFF" />
              </LinearGradient>
              <View style={styles.mapTextCol}>
                <ThemedText type="h4" style={{ marginBottom: 4 }}>
                  {location?.name ?? "Choose a nearby spot"}
                </ThemedText>
                <ThemedText
                  type="small"
                  style={{ color: theme.textSecondary, marginBottom: 4 }}
                >
                  {location?.distance ?? "—"}
                </ThemedText>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  {location?.note ?? "Public, well-lit, easy to find"}
                </ThemedText>
              </View>
              <View style={styles.chevron}>
                <Feather name="chevron-right" size={18} color={theme.text} />
              </View>
            </Pressable>
            <View style={styles.mapActions}>
              <Button
                style={styles.secondaryButton}
                onPress={handleChooseLocation}
              >
                Choose Location
              </Button>
              <Pressable style={styles.mapLink} onPress={handleOpenMap}>
                <Feather name="navigation" size={16} color={theme.link} />
                <ThemedText type="small" style={{ color: theme.link, marginLeft: 6 }}>
                  Open in Maps
                </ThemedText>
              </Pressable>
            </View>
            <Pressable style={styles.currentLocation} onPress={handleUseCurrentLocation}>
              <Feather name="target" size={16} color={theme.text} />
              <ThemedText type="small" style={{ marginLeft: 8, color: theme.text }}>
                Use my current location
              </ThemedText>
            </Pressable>
          </Card>

          <Card title="Date & time" icon="calendar">
            <LabeledField label="Pick a date">
              <View style={styles.chipsRow}>
                {(["Today", "Tomorrow", "Weekend"] as const).map((item) => {
                  const isActive = item === dateChoice;
                  return (
                    <Pressable
                      key={item}
                      onPress={() => setDateChoice(item)}
                      style={[
                        styles.pill,
                        {
                          backgroundColor: isActive
                            ? "#E6ECFF"
                            : theme.backgroundSecondary,
                          borderColor: isActive ? "#5B8CFF" : theme.border,
                        },
                      ]}
                    >
                      <ThemedText type="small" style={styles.pillText}>
                        {item}
                      </ThemedText>
                    </Pressable>
                  );
                })}
              </View>
            </LabeledField>

            <LabeledField label="Time">
              <View style={styles.chipsRow}>
                {["5:00 PM", "6:30 PM", "8:00 PM"].map((item) => {
                  const isActive = item === timeChoice;
                  return (
                    <Pressable
                      key={item}
                      onPress={() => setTimeChoice(item)}
                      style={[
                        styles.pill,
                        {
                          backgroundColor: isActive
                            ? "#EDE6FF"
                            : theme.backgroundSecondary,
                          borderColor: isActive ? "#7C5BFF" : theme.border,
                        },
                      ]}
                    >
                      <ThemedText type="small" style={styles.pillText}>
                        {item}
                      </ThemedText>
                    </Pressable>
                  );
                })}
              </View>
            </LabeledField>
          </Card>

          <Card title="Group size" icon="users">
            <View style={styles.sliderRow}>
              <ThemedText type="h4">{groupSizeLabel}</ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                3–10 people
              </ThemedText>
            </View>
            <Slider
              value={groupSize}
              onValueChange={(value) => setGroupSize(Math.round(value))}
              minimumValue={3}
              maximumValue={10}
              step={1}
              minimumTrackTintColor="#5B8CFF"
              maximumTrackTintColor={theme.border}
              thumbTintColor="#7C5BFF"
            />
          </Card>

          <Card title="Description (optional)" icon="message-square">
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="What's the plan?"
              placeholderTextColor={theme.textSecondary}
              style={[
                styles.textArea,
                {
                  backgroundColor: theme.backgroundSecondary,
                  color: theme.text,
                  borderColor: theme.border,
                },
              ]}
              multiline
              numberOfLines={4}
            />
          </Card>

          <View
            style={[
              styles.safetyBar,
              { backgroundColor: theme.backgroundSecondary },
            ]}
          >
            <View style={styles.safetyIcon}>
              <Feather name="shield" size={16} color="#5B8CFF" />
            </View>
            <ThemedText
              type="small"
              style={{ color: theme.textSecondary, flex: 1 }}
            >
              Events must be in public places for safety.
            </ThemedText>
          </View>

          <Card title="Extras" icon="sliders">
            <View style={styles.toggleRow}>
              <View>
                <ThemedText type="body">Public</ThemedText>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  Switch to friends-only if needed
                </ThemedText>
              </View>
              <Switch
                value={!isPrivate}
                onValueChange={(value) => setIsPrivate(!value)}
                thumbColor="#FFFFFF"
                trackColor={{ false: theme.border, true: "#5B8CFF" }}
              />
            </View>
            <View style={[styles.toggleRow, { marginTop: Spacing.md }]}>
              <View>
                <ThemedText type="body">Auto-match participants</ThemedText>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  Fill open seats with nearby members
                </ThemedText>
              </View>
              <Switch
                value={autoMatch}
                onValueChange={setAutoMatch}
                thumbColor="#FFFFFF"
                trackColor={{ false: theme.border, true: "#7C5BFF" }}
              />
            </View>
          </Card>
        </ScrollView>

        <View
          style={[
            styles.bottomBar,
            {
              paddingBottom: insets.bottom + Spacing.lg,
              backgroundColor: theme.backgroundRoot,
            },
          ]}
        >
          {isLive && (
            <View
              style={[
                styles.liveToast,
                {
                  borderColor: "#5B8CFF",
                  backgroundColor: "#E6ECFF",
                },
              ]}
            >
              <LinearGradient
                colors={["#5B8CFF", "#7C5BFF"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.liveDot}
              >
                <Feather name="radio" size={14} color="#FFFFFF" />
              </LinearGradient>
              <View style={{ marginLeft: Spacing.sm, flex: 1 }}>
                <ThemedText type="body" style={[styles.liveText, { color: "#5B8CFF" }]}>
                  🎉 Your meetup is LIVE!
                </ThemedText>
                <ThemedText
                  type="small"
                  style={{ color: "#5B8CFF" }}
                >
                  Shared with nearby members
                </ThemedText>
              </View>
            </View>
          )}
          <Button
            onPress={handleCreate}
            style={[styles.primaryButton, { shadowColor: "#5B8CFF" }]}
          >
            Create Event
          </Button>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

function Card({
  title,
  icon,
  children,
}: {
  title: string;
  icon: keyof typeof Feather.glyphMap;
  children: React.ReactNode;
}) {
  const { theme } = useTheme();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.backgroundDefault,
          borderColor: theme.border,
        },
      ]}
    >
      <View style={styles.cardHeader}>
        <View style={styles.cardTitleRow}>
          <Feather name={icon} size={18} color={theme.text} />
          <ThemedText type="h4" style={{ marginLeft: 8 }}>
            {title}
          </ThemedText>
        </View>
        <ThemedText type="small" style={{ color: theme.textSecondary }}>
          quick
        </ThemedText>
      </View>
      {children}
    </View>
  );
}

function LabeledField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <View style={{ marginBottom: Spacing.md }}>
      <ThemedText
        type="small"
        style={{ marginBottom: Spacing.xs, color: "#6B6B6B" }}
      >
        {label}
      </ThemedText>
      {children}
    </View>
  );
}

function HeroStat({
  icon,
  label,
  value,
}: {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.heroStat}>
      <View style={styles.heroIcon}>
        <Feather name={icon} size={14} color="#FFFFFF" />
      </View>
      <ThemedText type="small" style={[styles.heroStatLabel, { color: "#E9E8FF" }]}>
        {label}
      </ThemedText>
      <ThemedText type="h4" style={[styles.heroStatValue, { color: "#FFFFFF" }]}>
        {value}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing["2xl"],
  },
  heroCard: {
    borderRadius: BorderRadius["2xl"],
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    ...Shadows.floating,
  },
  heroHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Spacing.sm,
  },
  heroTitle: {
    ...Typography.h1,
  },
  heroSubtitle: {
    marginBottom: Spacing.md,
  },
  heroChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.lg,
    backgroundColor: "rgba(255,255,255,0.12)",
  },
  heroRow: {
    flexDirection: "row",
    marginTop: Spacing.sm,
  },
  heroStat: {
    flex: 1,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    backgroundColor: "rgba(255,255,255,0.12)",
  },
  heroIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.16)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.xs,
  },
  heroStatLabel: {
    marginBottom: 4,
  },
  heroStatValue: {
    fontWeight: "700",
  },
  card: {
    borderWidth: 1,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    ...Shadows.medium,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Spacing.md,
  },
  cardTitleRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  input: {
    height: Spacing.inputHeight,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.md,
    borderWidth: 1,
    fontSize: 16,
  },
  chipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  chip: {
    borderRadius: BorderRadius.full,
    padding: 2,
    borderWidth: 1,
  },
  chipGradient: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  chipText: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  mapPreview: {
    borderWidth: 1,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  mapGradient: {
    width: 52,
    height: 52,
    borderRadius: BorderRadius.full,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  mapTextCol: {
    flex: 1,
  },
  chevron: {
    marginLeft: Spacing.sm,
  },
  secondaryButton: {
    marginTop: Spacing.sm,
  },
  mapActions: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.sm,
  },
  mapLink: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  currentLocation: {
    marginTop: Spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Spacing.sm,
  },
  pill: {
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderWidth: 1,
  },
  pillText: {
    fontWeight: "500",
  },
  sliderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Spacing.sm,
  },
  textArea: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.md,
    minHeight: 120,
    textAlignVertical: "top",
  },
  safetyBar: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.lg,
    ...Shadows.small,
  },
  safetyIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#E6ECFF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.sm,
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  bottomBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: Spacing.lg,
    borderTopWidth: 0,
    gap: Spacing.sm,
    ...Shadows.large,
  },
  primaryButton: {
    borderRadius: BorderRadius["2xl"],
  },
  liveToast: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 2,
    marginBottom: Spacing.sm,
    ...Shadows.medium,
  },
  liveDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  liveText: {
    fontWeight: "700",
    fontSize: 16,
  },
});
