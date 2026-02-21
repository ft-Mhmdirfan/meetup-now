# Deploy Firebase Security Rules

## Quick Fix - Deploy Rules to Firebase

Run this command to deploy the security rules:

```bash
firebase deploy --only database,firestore:rules
```

Or deploy everything:

```bash
firebase deploy
```

## Alternative: Update Rules Manually in Firebase Console

If you don't have Firebase CLI or prefer manual update:

### For Realtime Database:
1. Go to: https://console.firebase.google.com/project/meetups-705ba/database/meetups-705ba-default-rtdb/rules
2. Replace with:
```json
{
  "rules": {
    "events": {
      "$eventId": {
        ".read": true,
        ".write": "auth != null"
      }
    }
  }
}
```
3. Click "Publish"

### For Firestore:
1. Go to: https://console.firebase.google.com/project/meetups-705ba/firestore/rules
2. Replace with:
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /events/{eventId} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    
    match /{document=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```
3. Click "Publish"

## What These Rules Do:

- **Realtime Database**: Anyone can read events, only authenticated users can write
- **Firestore**: Anyone can read, only authenticated users can write

## After Deploying:

Your app will work! Users can:
- ✅ Create events (when logged in)
- ✅ Join/leave events (when logged in)
- ✅ See real-time updates across all devices
- ✅ View events (even without login)

## Test It:

1. Login to your app
2. Create an event
3. Open app on another device
4. See the event appear instantly!
