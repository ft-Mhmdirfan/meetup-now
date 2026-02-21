# Testing Guide - New Features

## Test 1: Real-Time Location Selection

### Steps:
1. Open the app and navigate to Home tab
2. Tap "Host a Meetup" button
3. Scroll to the "Location" card
4. Tap "Use my current location" button
5. Grant location permissions if prompted

### Expected Results:
✅ Location name shows actual street address (e.g., "123 Main St San Francisco")
✅ Distance shows "You are here"
✅ Note shows "Real-time location"
✅ Coordinates are captured (check in saved data)

### Troubleshooting:
- If location shows "Current location" instead of address, check internet connection
- Reverse geocoding requires network access
- Make sure location permissions are granted

---

## Test 2: Visible Live Status

### Steps:
1. Fill out the Host Meetup form completely
2. Make sure a location is selected
3. Tap "Create Event" button
4. Look at the bottom of the screen

### Expected Results:
✅ Bright blue notification appears at bottom
✅ Shows "🎉 Your meetup is LIVE!"
✅ Has thick blue border (2px)
✅ Light blue background
✅ Radio icon (📻) visible
✅ Text is large and blue
✅ Has shadow effect

### Visual Check:
The notification should be VERY obvious and impossible to miss!

---

## Test 3: Meetup Data Persistence

### Steps:
1. Create a meetup with all details filled:
   - Title: "Coffee Meetup"
   - Category: "Coffee"
   - Location: Any location
   - Date: "Today"
   - Time: "6:30 PM"
   - Group size: 5
   - Description: "Test meetup"
2. Tap "Create Event"
3. Navigate to Meetups tab
4. Tap "My Meetups" segment

### Expected Results:
✅ Your created meetup appears in the list
✅ Shows correct title and details
✅ Status is "active"
✅ Can tap to view details

### Data Verification:
Close and reopen the app - meetup should still be there!

---

## Test 4: "My Meetups" Tab

### Steps:
1. Navigate to Meetups tab
2. Look at the segmented control at top
3. Tap each segment

### Expected Results:
✅ Three segments visible: "Active", "My Meetups", "Past"
✅ "Active" shows all active meetups
✅ "My Meetups" shows only YOUR hosted events
✅ "Past" shows completed/cancelled meetups

### Empty State Test:
If you haven't hosted any meetups:
✅ Shows empty state image
✅ Shows "No hosted meetups" title
✅ Shows helpful message
✅ Shows "Host Meetup" button
✅ Button navigates to Host Meetup screen

---

## Test 5: Location Validation

### Steps:
1. Go to Host Meetup screen
2. Fill out all fields EXCEPT location
3. Tap "Create Event"

### Expected Results:
✅ Alert appears: "Location required"
✅ Message: "Please choose a location for your meetup."
✅ Meetup is NOT created
✅ User stays on Host Meetup screen

---

## Test 6: Multiple Meetups

### Steps:
1. Create 3 different meetups with different titles
2. Go to Meetups tab → "My Meetups"
3. Verify all 3 appear

### Expected Results:
✅ All 3 meetups visible
✅ Sorted by creation time (newest first)
✅ Each shows correct title and details
✅ Can tap each one individually

---

## Test 7: Location Features

### Steps:
1. Go to Host Meetup screen
2. Test each location feature:
   - Tap "Choose Location" → Select from list
   - Tap "Open in Maps" → Opens map app
   - Tap "Use my current location" → Gets GPS

### Expected Results:
✅ "Choose Location" shows 3 preset options
✅ "Open in Maps" opens native maps app with location
✅ "Use my current location" gets real address
✅ Location preview updates with each selection

---

## Test 8: User Association

### Steps:
1. Create a meetup while logged in as User A
2. Log out
3. Log in as User B
4. Go to Meetups → "My Meetups"

### Expected Results:
✅ User B sees empty state (no meetups)
✅ User A's meetup is NOT visible to User B in "My Meetups"
✅ User A's meetup MAY be visible in "Active" (if public)

---

## Quick Checklist

Before submitting:
- [ ] Real-time location shows actual address
- [ ] Live status is bright and visible
- [ ] Meetups are saved and persist
- [ ] "My Meetups" tab works
- [ ] Empty states show correctly
- [ ] Location validation works
- [ ] Can create multiple meetups
- [ ] User association is correct
- [ ] All navigation works
- [ ] No crashes or errors

---

## Common Issues & Solutions

### Issue: Location shows "Current location" not address
**Solution**: Check internet connection, reverse geocoding needs network

### Issue: "My Meetups" is empty but I created meetups
**Solution**: Make sure you're logged in with the same account

### Issue: Live status not visible
**Solution**: Check if you're scrolled to bottom of screen

### Issue: Meetup not saved
**Solution**: Check if location was selected before creating

### Issue: Can't see "My Meetups" tab
**Solution**: Make sure MeetupsScreen.tsx was updated correctly

---

## Performance Notes

- Location requests may take 1-3 seconds
- Reverse geocoding requires network
- AsyncStorage is fast for small datasets
- No backend calls needed for basic functionality
