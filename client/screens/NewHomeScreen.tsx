import React, { useState } from "react";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Dimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import {
  CompositeNavigationProp,
  useNavigation,
} from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import { HomeStackParamList } from "@/navigation/HomeStackNavigator";
import { MainTabParamList } from "@/navigation/MainTabNavigator";

const { width } = Dimensions.get("window");

interface MeetupCard {
  id: string;
  title: string;
  distance: string;
  participants: number;
}

type NavigationProp = CompositeNavigationProp<
  NativeStackNavigationProp<HomeStackParamList, "Home">,
  BottomTabNavigationProp<MainTabParamList>
>;

export default function NewHomeScreen() {
  const navigation = useNavigation<NavigationProp>();
  const [isLoading, setIsLoading] = useState(false);

  const nearbyMeetups: MeetupCard[] = [
    { id: "1", title: "Coffee & Chat", distance: "0.5 km", participants: 4 },
    { id: "2", title: "Park Hangout", distance: "1.2 km", participants: 6 },
    { id: "3", title: "Board Games", distance: "2.0 km", participants: 5 },
  ];

  const handleImFree = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      navigation.navigate("MeetupsTab");
    }, 2000);
  };

  const handleHostMeetup = () => {
    navigation.navigate("HostMeetup");
  };

  return (
    <LinearGradient
      colors={["#667eea", "#764ba2", "#f093fb"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.logo}>OutMate</Text>
          <Text style={styles.greeting}>Hi, Ready to meet new people?</Text>
          <TouchableOpacity
            style={styles.hostButton}
            activeOpacity={0.85}
            onPress={handleHostMeetup}
          >
            <Feather name="plus" size={16} color="#fff" />
            <Text style={styles.hostButtonText}>Host a meetup</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.mainSection}>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={handleImFree}
            activeOpacity={0.9}
            disabled={isLoading}
          >
            {isLoading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#667eea" />
                <Text style={styles.loadingText}>Finding your group...</Text>
              </View>
            ) : (
              <>
                <Feather name="users" size={32} color="#667eea" />
                <Text style={styles.buttonText}>I'm Free</Text>
              </>
            )}
          </TouchableOpacity>
          <Text style={styles.subtitle}>Find a group near you in seconds</Text>
        </View>

        <View style={styles.bottomSection}>
          <View style={styles.sectionHeader}>
            <Feather name="map-pin" size={18} color="#FFFFFF" />
            <Text style={styles.sectionTitle}>
              {nearbyMeetups.length} active meetups nearby
            </Text>
          </View>

          <View style={styles.cardsContainer}>
            {nearbyMeetups.map((meetup) => (
              <View key={meetup.id} style={styles.meetupCard}>
                <View style={styles.cardContent}>
                  <Text style={styles.cardTitle}>{meetup.title}</Text>
                  <View style={styles.cardInfo}>
                    <View style={styles.infoItem}>
                      <Feather name="map-pin" size={12} color="#999" />
                      <Text style={styles.infoText}>{meetup.distance}</Text>
                    </View>
                    <View style={styles.infoItem}>
                      <Feather name="users" size={12} color="#999" />
                      <Text style={styles.infoText}>
                        {meetup.participants} people
                      </Text>
                    </View>
                  </View>
                </View>
                <Feather name="chevron-right" size={20} color="#CCC" />
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingTop: 60,
    paddingBottom: 40,
  },
  header: {
    alignItems: "center",
    marginBottom: 60,
  },
  logo: {
    fontSize: 32,
    fontWeight: "800",
    color: "#FFFFFF",
    marginBottom: 12,
    letterSpacing: 0.5,
  },
  greeting: {
    fontSize: 18,
    color: "#FFFFFF",
    opacity: 0.95,
    fontWeight: "500",
  },
  hostButton: {
    marginTop: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "rgba(255,255,255,0.16)",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.35)",
  },
  hostButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  mainSection: {
    alignItems: "center",
    paddingHorizontal: 24,
    marginBottom: 60,
  },
  primaryButton: {
    backgroundColor: "#FFFFFF",
    width: width - 80,
    height: 180,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 12,
    marginBottom: 16,
  },
  buttonText: {
    fontSize: 36,
    fontWeight: "800",
    color: "#667eea",
    marginTop: 12,
    letterSpacing: 0.5,
  },
  loadingContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    fontSize: 18,
    color: "#667eea",
    marginTop: 16,
    fontWeight: "600",
  },
  subtitle: {
    fontSize: 16,
    color: "#FFFFFF",
    opacity: 0.9,
    fontWeight: "500",
  },
  bottomSection: {
    paddingHorizontal: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    gap: 8,
  },
  sectionTitle: {
    fontSize: 16,
    color: "#FFFFFF",
    fontWeight: "600",
    opacity: 0.95,
  },
  cardsContainer: {
    gap: 12,
  },
  meetupCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#333",
    marginBottom: 8,
  },
  cardInfo: {
    flexDirection: "row",
    gap: 16,
  },
  infoItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  infoText: {
    fontSize: 13,
    color: "#999",
    fontWeight: "500",
  },
});
