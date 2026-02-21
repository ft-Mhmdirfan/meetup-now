# ⚡ QUICK START - Real-Time Events

## 🎯 Get Started in 5 Minutes

### Step 1: Deploy Firestore Rules (2 minutes)

1. Open: https://console.firebase.google.com
2. Select your project
3. Go to: **Firestore Database** → **Rules**
4. Copy this:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /events/{eventId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null 
                    && request.resource.data.hostId == request.auth.uid;
      allow update: if request.auth != null;
      allow delete: if request.auth != null 
                    && resource.data.hostId == request.auth.uid;
    }
  }
}
```

5. Click **Publish**

### Step 2: Add to Navigation (2 minutes)

Open `client/navigation/MainTabNavigator.tsx` and add:

```typescript
import RealTimeEventsScreen from "@/screens/RealTimeEventsScreen";

// Add this screen to your tab navigator:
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
```

### Step 3: Restart App (1 minute)

```bash
npx expo start --clear
```

### Step 4: Test! (30 seconds)

1. Open app
2. Go to Events tab
3. See live events
4. Join an event
5. Watch real-time updates! 🔥

## ✅ That's It!

Your real-time event system is now live!

## 🧪 Quick Test

### Test Real-Time Sync:

1. **Device 1**: Open app → Events tab
2. **Device 2**: Open app → Events tab
3. **Device 1**: Host a new event
4. **Device 2**: Event appears INSTANTLY ✅
5. **Device 2**: Join the event
6. **Device 1**: Member count updates INSTANTLY ✅

## 📱 What You Can Do Now

### Host Events:
- Go to Home → Host Meetup
- Fill in details
- Tap Create Event
- Event appears on all devices instantly

### Join Events:
- Go to Events tab
- See all live events
- Tap Join on any event
- Member count updates everywhere

### Leave Events:
- Find event you joined
- Tap Leave
- Removed instantly from all devices

## 🎨 Features

✅ **Real-Time Sync** - Instant updates across all devices
✅ **Join/Leave** - One-tap join with live member count
✅ **Member Limits** - Can't join when full
✅ **Host Badge** - Shows who created the event
✅ **Beautiful UI** - Modern cards with gradients
✅ **Secure** - Firebase Auth + Security Rules

## 📚 Need More Info?

Read these guides:
- `REALTIME_EVENTS_GUIDE.md` - Complete documentation
- `NAVIGATION_INTEGRATION.md` - Navigation examples
- `REALTIME_EVENTS_SUMMARY.md` - Full feature list

## 🆘 Troubleshooting

### Events not showing?
- Check Firestore rules are published
- Verify user is logged in
- Check internet connection

### Real-time not working?
- Restart app with cleared cache
- Check Firebase Console for errors
- Verify Firestore rules allow read

### Can't join events?
- Check if event is full
- Verify user is authenticated
- Check console for errors

## 🎉 You're Done!

Your app now has:
- ✅ Real-time event hosting
- ✅ Instant join/leave
- ✅ Multi-device sync
- ✅ Secure authentication
- ✅ Beautiful UI

**Enjoy your real-time event system!** 🚀🔥
