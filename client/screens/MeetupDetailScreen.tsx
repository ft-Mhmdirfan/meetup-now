import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  StyleSheet,
  View,
  FlatList,
  TextInput,
  Pressable,
  Platform,
  Linking,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, {
  FadeIn,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import { Avatar } from "@/components/Avatar";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/context/SupabaseAuthContext";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import {
  getMeetupById,
  getMessages,
  saveMessage,
  generateId,
  Meetup,
  Message,
} from "@/lib/storage";
import { confirmArrival, cancelMeetup } from "@/lib/matchingService";

type MeetupDetailRouteProp = RouteProp<RootStackParamList, "MeetupDetail">;

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function MeetupDetailScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const { user } = useAuth();
  const navigation = useNavigation();
  const route = useRoute<MeetupDetailRouteProp>();
  const { meetupId } = route.params;

  const [meetup, setMeetup] = useState<Meetup | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);

  const flatListRef = useRef<FlatList>(null);
  const sendButtonScale = useSharedValue(1);

  useEffect(() => {
    loadMeetupData();
  }, [meetupId]);

  const loadMeetupData = async () => {
    try {
      const meetupData = await getMeetupById(meetupId);
      const messagesData = await getMessages(meetupId);
      setMeetup(meetupData);
      setMessages(messagesData);
    } catch (error) {
      console.error("Failed to load meetup:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!inputText.trim() || !user || !meetup) return;

    setIsSending(true);
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    try {
      const newMessage: Message = {
        id: generateId(),
        meetupId: meetup.id,
        senderId: user.id,
        senderName: user.displayName,
        text: inputText.trim(),
        createdAt: new Date().toISOString(),
      };

      await saveMessage(newMessage);
      setMessages((prev) => [newMessage, ...prev]);
      setInputText("");
    } catch (error) {
      console.error("Failed to send message:", error);
    } finally {
      setIsSending(false);
    }
  };

  const handleArrival = async () => {
    if (!meetup || !user) return;

    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }

    const updated = await confirmArrival(meetup, user.id);
    setMeetup(updated);
  };

  const handleCancel = async () => {
    if (!meetup) return;

    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }

    const updated = await cancelMeetup(meetup);
    setMeetup(updated);
    navigation.goBack();
  };

  const handleGetDirections = () => {
    if (!meetup) return;

    const { latitude, longitude, name } = meetup.location;
    const url = Platform.select({
      ios: `maps:0,0?q=${encodeURIComponent(name)}@${latitude},${longitude}`,
      android: `geo:0,0?q=${latitude},${longitude}(${encodeURIComponent(name)})`,
      default: `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`,
    });

    if (url) {
      Linking.openURL(url);
    }
  };

  const sendButtonAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: sendButtonScale.value }],
  }));

  const handleSendPressIn = () => {
    sendButtonScale.value = withSpring(0.9, { damping: 15, stiffness: 150 });
  };

  const handleSendPressOut = () => {
    sendButtonScale.value = withSpring(1, { damping: 15, stiffness: 150 });
  };

  const currentUser = meetup?.members.find((m) => m.id === user?.id);
  const hasArrived = currentUser?.hasArrived || false;
  const arrivedCount = meetup?.members.filter((m) => m.hasArrived).length || 0;

  const getTimeRemaining = () => {
    if (!meetup) return "";
    const scheduled = new Date(meetup.scheduledTime).getTime();
    const now = Date.now();
    const diff = scheduled - now;

    if (diff <= 0) return "Now";

    const minutes = Math.floor(diff / 60000);
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    return `${hours}h ${minutes % 60}m`;
  };

  const renderMessage = ({ item, index }: { item: Message; index: number }) => {
    const isOwnMessage = item.senderId === user?.id;
    const member = meetup?.members.find((m) => m.id === item.senderId);

    return (
      <Animated.View
        entering={FadeInUp.duration(300).delay(index * 50)}
        style={[
          styles.messageContainer,
          isOwnMessage ? styles.ownMessage : styles.otherMessage,
        ]}
      >
        {!isOwnMessage ? (
          <Avatar avatarIndex={member?.avatarIndex || 0} size={28} />
        ) : null}
        <View
          style={[
            styles.messageBubble,
            {
              backgroundColor: isOwnMessage
                ? theme.link
                : theme.backgroundSecondary,
            },
          ]}
        >
          {!isOwnMessage ? (
            <ThemedText type="small" style={styles.senderName}>
              {item.senderName}
            </ThemedText>
          ) : null}
          <ThemedText
            type="body"
            style={[
              styles.messageText,
              { color: isOwnMessage ? "#FFFFFF" : theme.text },
            ]}
          >
            {item.text}
          </ThemedText>
        </View>
      </Animated.View>
    );
  };

  const renderEmptyChat = () => (
    <View style={styles.emptyChatContainer}>
      <Feather name="message-circle" size={48} color={theme.textSecondary} />
      <ThemedText type="body" style={styles.emptyChatText}>
        Start the conversation!
      </ThemedText>
    </View>
  );

  if (isLoading) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.link} />
      </ThemedView>
    );
  }

  if (!meetup) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <ThemedText type="body">Meetup not found</ThemedText>
      </ThemedView>
    );
  }

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      behavior="padding"
      keyboardVerticalOffset={0}
    >
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        inverted={messages.length > 0}
        ListHeaderComponent={
          <View
            style={[
              styles.headerContent,
              { paddingTop: headerHeight + Spacing.lg },
            ]}
          >
            <Animated.View entering={FadeIn.duration(400)}>
              <Card
                elevation={1}
                style={[styles.locationCard, { borderColor: theme.border }]}
              >
                <View style={styles.locationHeader}>
                  <View style={styles.locationInfo}>
                    <ThemedText type="headline">
                      {meetup.location.name}
                    </ThemedText>
                    <View style={styles.addressRow}>
                      <Feather
                        name="map-pin"
                        size={14}
                        color={theme.textSecondary}
                      />
                      <ThemedText type="small" style={styles.addressText}>
                        {meetup.location.address}
                      </ThemedText>
                    </View>
                  </View>
                  <View style={styles.timeContainer}>
                    <Feather name="clock" size={16} color={theme.link} />
                    <ThemedText type="headline" style={{ color: theme.link }}>
                      {getTimeRemaining()}
                    </ThemedText>
                  </View>
                </View>

                <Pressable
                  onPress={handleGetDirections}
                  style={({ pressed }) => [
                    styles.directionsButton,
                    { backgroundColor: theme.backgroundSecondary },
                    { opacity: pressed ? 0.8 : 1 },
                  ]}
                >
                  <Feather name="navigation" size={16} color={theme.link} />
                  <ThemedText type="body" style={{ color: theme.link }}>
                    Get Directions
                  </ThemedText>
                </Pressable>
              </Card>
            </Animated.View>

            <Animated.View entering={FadeIn.duration(400).delay(100)}>
              <Card
                elevation={1}
                style={[styles.membersCard, { borderColor: theme.border }]}
              >
                <View style={styles.membersHeader}>
                  <ThemedText type="headline">
                    Group ({meetup.members.length})
                  </ThemedText>
                  <View style={styles.arrivedBadge}>
                    <Feather
                      name="check-circle"
                      size={14}
                      color={theme.success}
                    />
                    <ThemedText type="small" style={{ color: theme.success }}>
                      {arrivedCount} arrived
                    </ThemedText>
                  </View>
                </View>

                <View style={styles.membersGrid}>
                  {meetup.members.map((member) => (
                    <View key={member.id} style={styles.memberItem}>
                      <Avatar
                        avatarIndex={member.avatarIndex}
                        size={48}
                        showCheckmark={member.hasArrived}
                      />
                      <ThemedText
                        type="small"
                        style={styles.memberName}
                        numberOfLines={1}
                      >
                        {member.id === user?.id ? "You" : member.displayName}
                      </ThemedText>
                    </View>
                  ))}
                </View>
              </Card>
            </Animated.View>

            {meetup.status === "active" || meetup.status === "matched" ? (
              <Animated.View
                entering={FadeIn.duration(400).delay(200)}
                style={styles.actionButtons}
              >
                {!hasArrived ? (
                  <Button
                    onPress={handleArrival}
                    style={[styles.arrivalButton, Shadows.floating]}
                  >
                    I'm Here!
                  </Button>
                ) : (
                  <View
                    style={[
                      styles.arrivedConfirmation,
                      { backgroundColor: theme.success + "20" },
                    ]}
                  >
                    <Feather
                      name="check-circle"
                      size={20}
                      color={theme.success}
                    />
                    <ThemedText type="body" style={{ color: theme.success }}>
                      You've checked in!
                    </ThemedText>
                  </View>
                )}

                <Pressable
                  onPress={handleCancel}
                  style={({ pressed }) => [
                    styles.cancelButton,
                    { opacity: pressed ? 0.7 : 1 },
                  ]}
                >
                  <ThemedText type="small" style={styles.cancelText}>
                    Cancel Meetup
                  </ThemedText>
                </Pressable>
              </Animated.View>
            ) : null}

            <View style={styles.chatDivider}>
              <View
                style={[styles.dividerLine, { backgroundColor: theme.border }]}
              />
              <ThemedText type="small" style={styles.chatLabel}>
                Group Chat
              </ThemedText>
              <View
                style={[styles.dividerLine, { backgroundColor: theme.border }]}
              />
            </View>
          </View>
        }
        ListEmptyComponent={renderEmptyChat}
        contentContainerStyle={[
          styles.chatContent,
          messages.length === 0 && styles.emptyChatContent,
        ]}
        showsVerticalScrollIndicator={false}
      />

      <View
        style={[
          styles.inputContainer,
          {
            backgroundColor: theme.backgroundDefault,
            borderTopColor: theme.border,
            paddingBottom: insets.bottom > 0 ? insets.bottom : Spacing.md,
          },
        ]}
      >
        <View
          style={[
            styles.textInputWrapper,
            { backgroundColor: theme.backgroundSecondary },
          ]}
        >
          <TextInput
            style={[styles.textInput, { color: theme.text }]}
            placeholder="Type a message..."
            placeholderTextColor={theme.textSecondary}
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={500}
            testID="input-message"
          />
        </View>

        <AnimatedPressable
          onPress={handleSendMessage}
          onPressIn={handleSendPressIn}
          onPressOut={handleSendPressOut}
          disabled={!inputText.trim() || isSending}
          style={[
            styles.sendButton,
            {
              backgroundColor:
                inputText.trim() && !isSending ? theme.link : theme.border,
            },
            sendButtonAnimatedStyle,
          ]}
          testID="button-send"
        >
          {isSending ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Feather name="send" size={18} color="#FFFFFF" />
          )}
        </AnimatedPressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  headerContent: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.lg,
    paddingBottom: Spacing.lg,
  },
  locationCard: {
    borderWidth: 1,
    gap: Spacing.md,
  },
  locationHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  locationInfo: {
    flex: 1,
    gap: Spacing.xs,
  },
  addressRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  addressText: {
    opacity: 0.7,
  },
  timeContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  directionsButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.sm,
  },
  membersCard: {
    borderWidth: 1,
    gap: Spacing.md,
  },
  membersHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  arrivedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  membersGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.lg,
  },
  memberItem: {
    alignItems: "center",
    gap: Spacing.xs,
    width: 60,
  },
  memberName: {
    textAlign: "center",
  },
  actionButtons: {
    gap: Spacing.md,
    alignItems: "center",
  },
  arrivalButton: {
    width: "100%",
  },
  arrivedConfirmation: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing["2xl"],
    borderRadius: BorderRadius.md,
    width: "100%",
  },
  cancelButton: {
    paddingVertical: Spacing.md,
  },
  cancelText: {
    color: "#FF3B30",
  },
  chatDivider: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    marginTop: Spacing.md,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  chatLabel: {
    opacity: 0.5,
  },
  chatContent: {
    paddingHorizontal: Spacing.lg,
  },
  emptyChatContent: {
    flex: 1,
  },
  emptyChatContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing["4xl"],
    gap: Spacing.md,
  },
  emptyChatText: {
    opacity: 0.5,
  },
  messageContainer: {
    flexDirection: "row",
    gap: Spacing.sm,
    marginVertical: Spacing.xs,
  },
  ownMessage: {
    justifyContent: "flex-end",
  },
  otherMessage: {
    justifyContent: "flex-start",
  },
  messageBubble: {
    maxWidth: "75%",
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  senderName: {
    fontWeight: "600",
    marginBottom: Spacing.xs,
  },
  messageText: {},
  inputContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
  },
  textInputWrapper: {
    flex: 1,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    minHeight: 40,
    maxHeight: 100,
  },
  textInput: {
    fontSize: 16,
    lineHeight: 22,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
});
