# 🧭 Navigation Integration

## Add Events Screen to Your App

### Option 1: Add to Tab Navigator (Recommended)

Update `client/navigation/MainTabNavigator.tsx`:

```typescript
import RealTimeEventsScreen from "@/screens/RealTimeEventsScreen";

// Add to tab navigator
<Tab.Screen
  name="EventsTab"
  component={RealTimeEventsScreen}
  options={{
    title: "Events",
    tabBarIcon: ({ color, size }) => (
      <Feather name="zap" size={size} color={color} />
    ),
  }}
/>
```

### Option 2: Add to Stack Navigator

Update `client/navigation/HomeStackNavigator.tsx`:

```typescript
import RealTimeEventsScreen from "@/screens/RealTimeEventsScreen";

// Add to type
export type HomeStackParamList = {
  Home: undefined;
  HostMeetup: undefined;
  Events: undefined; // Add this
};

// Add to stack
<Stack.Screen
  name="Events"
  component={RealTimeEventsScreen}
  options={{
    headerTitle: "Live Events",
  }}
/>
```

### Option 3: Replace Existing Meetups Screen

Update `client/navigation/MeetupsStackNavigator.tsx`:

```typescript
import RealTimeEventsScreen from "@/screens/RealTimeEventsScreen";

// Replace MeetupsScreen with RealTimeEventsScreen
<Stack.Screen
  name="Meetups"
  component={RealTimeEventsScreen}
  options={{
    headerTitle: "Live Events",
  }}
/>
```

## Quick Test

### 1. Add Navigation Button

In your HomeScreen or any screen:

```typescript
import { useNavigation } from "@react-navigation/native";

const navigation = useNavigation();

<Button onPress={() => navigation.navigate("Events")}>
  View Live Events
</Button>
```

### 2. Test Real-Time

1. Open app on Device 1
2. Navigate to Events screen
3. Open app on Device 2
4. Navigate to Events screen
5. On Device 1: Host an event
6. On Device 2: Event appears instantly! ✅
7. On Device 2: Join the event
8. On Device 1: Member count updates! ✅

## Full Tab Navigator Example

```typescript
// client/navigation/MainTabNavigator.tsx
import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Feather } from "@expo/vector-icons";
import HomeStackNavigator from "@/navigation/HomeStackNavigator";
import RealTimeEventsScreen from "@/screens/RealTimeEventsScreen";
import ProfileStackNavigator from "@/navigation/ProfileStackNavigator";
import { useTheme } from "@/hooks/useTheme";

export type MainTabParamList = {
  HomeTab: undefined;
  EventsTab: undefined;
  ProfileTab: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();

export default function MainTabNavigator() {
  const { theme } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: theme.tabIconSelected,
        tabBarInactiveTintColor: theme.tabIconDefault,
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeStackNavigator}
        options={{
          title: "Home",
          tabBarIcon: ({ color, size }) => (
            <Feather name="home" size={size} color={color} />
          ),
          headerShown: false,
        }}
      />
      
      <Tab.Screen
        name="EventsTab"
        component={RealTimeEventsScreen}
        options={{
          title: "Events",
          tabBarIcon: ({ color, size }) => (
            <Feather name="zap" size={size} color={color} />
          ),
          headerTitle: "Live Events",
        }}
      />
      
      <Tab.Screen
        name="ProfileTab"
        component={ProfileStackNavigator}
        options={{
          title: "Profile",
          tabBarIcon: ({ color, size }) => (
            <Feather name="user" size={size} color={color} />
          ),
          headerShown: false,
        }}
      />
    </Tab.Navigator>
  );
}
```

## Navigation Flow

```
App Start
    ↓
Main Tab Navigator
    ├── Home Tab
    │   ├── Home Screen
    │   └── Host Meetup Screen
    │
    ├── Events Tab ← NEW!
    │   └── Real-Time Events Screen
    │       ├── Event List (Real-time)
    │       ├── Join/Leave Events
    │       └── Live Updates
    │
    └── Profile Tab
        └── Profile Screen
```

## Quick Integration Steps

1. **Import the screen**:
   ```typescript
   import RealTimeEventsScreen from "@/screens/RealTimeEventsScreen";
   ```

2. **Add to navigator**:
   ```typescript
   <Tab.Screen name="EventsTab" component={RealTimeEventsScreen} />
   ```

3. **Restart app**:
   ```bash
   npx expo start --clear
   ```

4. **Test**:
   - Navigate to Events tab
   - See live events
   - Join/leave events
   - Watch real-time updates!

That's it! Your real-time events system is integrated! 🎉
