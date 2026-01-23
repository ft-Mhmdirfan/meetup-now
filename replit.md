# MeetUp Now - Real-World Group Meetup Platform

## Overview
A mobile-first application that enables spontaneous real-world connections. Users can press "I'm Free Now" to get matched into groups of 3-5 nearby people, receive a public meetup location, chat with their group, and confirm their arrival.

## Current State
MVP implementation with:
- User authentication (local mock auth with AsyncStorage)
- "I'm Free Now" matching button with animated UI
- Group matching simulation
- Meetup detail view with location, members, and chat
- Active/Past meetups list with segmented control
- User profile with preferences

## Tech Stack
- **Frontend**: Expo React Native with TypeScript
- **Backend**: Express.js (currently minimal - data stored locally)
- **Storage**: AsyncStorage for local data persistence
- **State Management**: React Query + React Context
- **Navigation**: React Navigation 7+ (Tab + Stack)
- **Styling**: Custom theme with Nunito font

## Project Structure
```
client/
├── App.tsx                    # Root app with providers
├── components/                # Reusable UI components
│   ├── Avatar.tsx            # User avatar with checkmark support
│   ├── Button.tsx            # Primary button
│   ├── Card.tsx              # Elevated card component
│   ├── EmptyState.tsx        # Empty state with illustration
│   ├── ErrorBoundary.tsx     # App crash handling
│   ├── LoadingSkeleton.tsx   # Loading shimmer
│   ├── MeetupCard.tsx        # Meetup list item
│   └── ...
├── constants/theme.ts         # Colors, spacing, typography
├── context/AuthContext.tsx    # Authentication context
├── lib/
│   ├── storage.ts            # AsyncStorage utilities
│   ├── matchingService.ts    # Group matching logic
│   └── query-client.ts       # React Query setup
├── navigation/               # Navigation structure
│   ├── RootStackNavigator.tsx
│   ├── MainTabNavigator.tsx
│   └── ...
└── screens/
    ├── HomeScreen.tsx        # Main "I'm Free Now" screen
    ├── LoginScreen.tsx       # Authentication screen
    ├── MeetupsScreen.tsx     # Active/Past meetups list
    ├── MeetupDetailScreen.tsx # Meetup detail with chat
    └── ProfileScreen.tsx     # User settings

server/
├── index.ts                  # Express server setup
├── routes.ts                 # API routes
└── storage.ts                # Server storage

shared/
└── schema.ts                 # Shared data schemas
```

## Key Features
1. **Authentication**: Simple name-based login stored locally
2. **Matching Flow**: Animated button with pulse effect, simulated 2-4 second matching
3. **Meetup Management**: View active meetups, confirm arrival, chat with group
4. **Profile Settings**: Avatar selection, display name, notification preferences, radius

## Design Guidelines
- Primary color: #FF6B35 (vibrant coral-orange)
- Font: Nunito (Google Fonts)
- Rounded corners, subtle shadows, haptic feedback
- See design_guidelines.md for full specifications

## Running the App
- **Frontend**: `npm run expo:dev` (port 8081)
- **Backend**: `npm run server:dev` (port 5000)

## Recent Changes
- Initial MVP implementation (Jan 2026)
- Created all core screens and navigation
- Implemented local storage for meetups and messages
- Added group matching simulation

## Next Steps
- Real-time chat with WebSockets
- Location services integration (expo-location)
- Map view for meetup locations (react-native-maps)
- Backend API integration for multi-device sync
- Push notifications for match alerts
