import AsyncStorage from "@react-native-async-storage/async-storage";

const KEYS = {
  USER: "@meetup_user",
  MEETUPS: "@meetup_meetups",
  MESSAGES: "@meetup_messages",
  PREFERENCES: "@meetup_preferences",
};

export interface User {
  id: string;
  displayName: string;
  avatarIndex: number;
  createdAt: string;
}

export interface MeetupMember {
  id: string;
  displayName: string;
  avatarIndex: number;
  hasArrived: boolean;
}

export interface Meetup {
  id: string;
  status: "searching" | "matched" | "active" | "completed" | "cancelled";
  title?: string;
  category?: string;
  description?: string;
  members: MeetupMember[];
  location: {
    name: string;
    address: string;
    latitude: number;
    longitude: number;
  };
  scheduledTime: string;
  groupSize?: number;
  isPrivate?: boolean;
  autoMatch?: boolean;
  createdBy?: string;
  createdAt: string;
  completedAt?: string;
}

export interface Message {
  id: string;
  meetupId: string;
  senderId: string;
  senderName: string;
  text: string;
  createdAt: string;
}

export interface UserPreferences {
  notificationsEnabled: boolean;
  radiusKm: number;
}

export async function getUser(): Promise<User | null> {
  try {
    const data = await AsyncStorage.getItem(KEYS.USER);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

export async function saveUser(user: User): Promise<void> {
  await AsyncStorage.setItem(KEYS.USER, JSON.stringify(user));
}

export async function deleteUser(): Promise<void> {
  await AsyncStorage.multiRemove([
    KEYS.USER,
    KEYS.MEETUPS,
    KEYS.MESSAGES,
    KEYS.PREFERENCES,
  ]);
}

export async function getMeetups(): Promise<Meetup[]> {
  try {
    const data = await AsyncStorage.getItem(KEYS.MEETUPS);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export async function saveMeetup(meetup: Meetup): Promise<void> {
  const meetups = await getMeetups();
  const index = meetups.findIndex((m) => m.id === meetup.id);
  if (index >= 0) {
    meetups[index] = meetup;
  } else {
    meetups.unshift(meetup);
  }
  await AsyncStorage.setItem(KEYS.MEETUPS, JSON.stringify(meetups));
}

export async function getMeetupById(id: string): Promise<Meetup | null> {
  const meetups = await getMeetups();
  return meetups.find((m) => m.id === id) || null;
}

export async function getMessages(meetupId: string): Promise<Message[]> {
  try {
    const data = await AsyncStorage.getItem(KEYS.MESSAGES);
    const allMessages: Message[] = data ? JSON.parse(data) : [];
    return allMessages.filter((m) => m.meetupId === meetupId);
  } catch {
    return [];
  }
}

export async function saveMessage(message: Message): Promise<void> {
  try {
    const data = await AsyncStorage.getItem(KEYS.MESSAGES);
    const allMessages: Message[] = data ? JSON.parse(data) : [];
    allMessages.push(message);
    await AsyncStorage.setItem(KEYS.MESSAGES, JSON.stringify(allMessages));
  } catch {
    console.error("Failed to save message");
  }
}

export async function getPreferences(): Promise<UserPreferences> {
  try {
    const data = await AsyncStorage.getItem(KEYS.PREFERENCES);
    return data
      ? JSON.parse(data)
      : { notificationsEnabled: true, radiusKm: 5 };
  } catch {
    return { notificationsEnabled: true, radiusKm: 5 };
  }
}

export async function savePreferences(prefs: UserPreferences): Promise<void> {
  await AsyncStorage.setItem(KEYS.PREFERENCES, JSON.stringify(prefs));
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}
