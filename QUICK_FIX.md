# QUICK FIX - Update Firebase Realtime Database Rules

## Do This NOW (Takes 30 seconds):

1. **Open this link:** https://console.firebase.google.com/project/meetups-705ba/database/meetups-705ba-default-rtdb/rules

2. **Replace ALL the text with this:**
```json
{
  "rules": {
    ".read": true,
    ".write": true
  }
}
```

3. **Click the "Publish" button**

4. **Restart your app**

## That's it! ✅

Your app will now work. This allows anyone to read and write (good for testing).

## For Production (Later):

Change to this for better security:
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

This requires users to be logged in to create events.
