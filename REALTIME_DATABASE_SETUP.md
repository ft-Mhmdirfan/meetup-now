# Firebase Realtime Database Setup Guide

## ✅ What's Been Set Up

Your Firebase Realtime Database is now configured for real-time event syncing across multiple devices!

### Files Created/Modified:

1. **`.env`** - Added database URL
2. **`client/lib/firebase.ts`** - Added Realtime Database initialization
3. **`client/lib/realtimeEventsService.ts`** - Service for event operations
4. **`client/hooks/useRealtimeEvents.ts`** - React hooks for real-time data
5. **`client/screens/RealtimeEventsDemo.tsx`** - Demo screen

## 🚀 How It Works

### Real-Time Features:
- ✅ Multiple devices see the same events instantly
- ✅ Member count updates live when users join/leave
- ✅ All changes sync in real-time across all connected devices
- ✅ Automatic reconnection on network changes

### Database Structure:
```
events/
  └── event_123456/
      ├── id: "event_123456"
      ├── title: "Coffee & Chai"
      ├── description: "Join us for coffee"
      ├── date: "2024-01-15"
      ├── time: "10:00 AM"
      ├── location: "Local Cafe"
      ├── memberCount: 5
      ├── members/
      │   ├── user1: { name: "John", joinedAt: 1234567890 }
      │   └── user2: { name: "Jane", joinedAt: 1234567891 }
      ├── createdAt: 1234567890
      └── updatedAt: 1234567895
```

## 📱 Usage Examples

### 1. Display Real-Time Events List

```tsx
import { useRealtimeEvents } from '@/hooks/useRealtimeEvents';

function EventsList() {
  const { events, loading } = useRealtimeEvents();
  
  return (
    <FlatList
      data={events}
      renderItem={({ item }) => (
        <Text>{item.title} - {item.memberCount} members</Text>
      )}
    />
  );
}
```

### 2. Join/Leave Events

```tsx
import { realtimeEventsService } from '@/lib/realtimeEventsService';
import { auth } from '@/lib/firebase';

// Join event
await realtimeEventsService.joinEvent(
  'event_123',
  auth.currentUser.uid,
  'John Doe'
);

// Leave event
await realtimeEventsService.leaveEvent('event_123', auth.currentUser.uid);
```

### 3. Create New Event

```tsx
await realtimeEventsService.createEvent({
  id: `event_${Date.now()}`,
  title: 'Coffee & Chai',
  description: 'Join us for coffee',
  date: '2024-01-15',
  time: '10:00 AM',
  location: 'Local Cafe',
});
```

### 4. Subscribe to Single Event

```tsx
import { useRealtimeEvent } from '@/hooks/useRealtimeEvents';

function EventDetail({ eventId }) {
  const { event, loading } = useRealtimeEvent(eventId);
  
  return <Text>{event?.memberCount} members</Text>;
}
```

## 🔧 Integration Steps

### Option 1: Use the Demo Screen

Add to your navigation:

```tsx
import RealtimeEventsDemo from '@/screens/RealtimeEventsDemo';

// In your navigator
<Stack.Screen 
  name="RealtimeEvents" 
  component={RealtimeEventsDemo}
  options={{ title: 'Live Events' }}
/>
```

### Option 2: Add to Existing Screens

Replace your existing event list with real-time version:

```tsx
// Before
const [events, setEvents] = useState([]);

// After
import { useRealtimeEvents } from '@/hooks/useRealtimeEvents';
const { events, loading } = useRealtimeEvents();
```

## 🔐 Firebase Security Rules

Add these rules to your Firebase Realtime Database:

```json
{
  "rules": {
    "events": {
      "$eventId": {
        ".read": true,
        ".write": "auth != null",
        "members": {
          "$userId": {
            ".write": "auth != null && auth.uid == $userId"
          }
        }
      }
    }
  }
}
```

## 🧪 Testing Real-Time Sync

1. **Open app on Device 1**
   - Create an event "Coffee & Chai"
   - Join the event

2. **Open app on Device 2**
   - You'll instantly see "Coffee & Chai" appear
   - Member count shows 1

3. **On Device 2**
   - Join "Coffee & Chai"
   - Member count updates to 2

4. **On Device 1**
   - Member count automatically updates to 2 (no refresh needed!)

## 📊 API Reference

### realtimeEventsService

| Method | Description |
|--------|-------------|
| `subscribeToEvents(callback)` | Listen to all events |
| `subscribeToEvent(id, callback)` | Listen to one event |
| `createEvent(event)` | Create new event |
| `joinEvent(eventId, userId, userName)` | Join event |
| `leaveEvent(eventId, userId)` | Leave event |
| `isMember(eventId, userId)` | Check membership |
| `deleteEvent(eventId)` | Delete event |

### Hooks

| Hook | Returns | Description |
|------|---------|-------------|
| `useRealtimeEvents()` | `{ events, loading }` | All events with live updates |
| `useRealtimeEvent(id)` | `{ event, loading }` | Single event with live updates |

## 🎯 Next Steps

1. **Test the demo screen** - See real-time sync in action
2. **Integrate into your app** - Replace static data with real-time hooks
3. **Customize the UI** - Use your existing components
4. **Add more features** - Comments, likes, notifications, etc.

## 💡 Tips

- Events update automatically - no manual refresh needed
- Works offline - changes sync when back online
- Efficient - only changed data is transmitted
- Scalable - handles thousands of concurrent users

## 🐛 Troubleshooting

**Events not syncing?**
- Check Firebase console for database URL
- Verify security rules allow read/write
- Ensure user is authenticated

**Member count not updating?**
- Check network connection
- Verify Firebase Realtime Database is enabled
- Check browser/app console for errors

---

**Your database URL:** `https://meetups-705ba-default-rtdb.asia-southeast1.firebasedatabase.app/`

Ready to test! 🚀
