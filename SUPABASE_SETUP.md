# Supabase Setup for Real-Time Events

## Step 1: Create Supabase Project

1. Go to https://supabase.com
2. Sign up / Login
3. Click "New Project"
4. Fill in:
   - Name: `meetup-connect`
   - Database Password: (save this!)
   - Region: Choose closest to you
5. Click "Create new project"

## Step 2: Get Your Credentials

1. Go to Project Settings > API
2. Copy these values:
   - **Project URL** (looks like: `https://xxxxx.supabase.co`)
   - **anon public key** (starts with `eyJ...`)

## Step 3: Add to .env File

Add these lines to your `.env` file:

```env
EXPO_PUBLIC_SUPABASE_URL=your_project_url_here
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
```

## Step 4: Create Database Tables

Go to SQL Editor in Supabase Dashboard and run this:

```sql
-- Create events table
CREATE TABLE events (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  date TEXT NOT NULL,
  time TEXT NOT NULL,
  location TEXT NOT NULL,
  category TEXT,
  group_size INTEGER DEFAULT 5,
  member_count INTEGER DEFAULT 0,
  host_id TEXT NOT NULL,
  host_name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create event_members table
CREATE TABLE event_members (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  event_id UUID REFERENCES events(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL,
  user_name TEXT NOT NULL,
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(event_id, user_id)
);

-- Create function to increment member count
CREATE OR REPLACE FUNCTION increment_member_count(event_id UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE events 
  SET member_count = member_count + 1, updated_at = NOW()
  WHERE id = event_id;
END;
$$ LANGUAGE plpgsql;

-- Create function to decrement member count
CREATE OR REPLACE FUNCTION decrement_member_count(event_id UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE events 
  SET member_count = GREATEST(member_count - 1, 0), updated_at = NOW()
  WHERE id = event_id;
END;
$$ LANGUAGE plpgsql;

-- Enable Row Level Security
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_members ENABLE ROW LEVEL SECURITY;

-- Create policies for events (allow all for now)
CREATE POLICY "Allow all access to events" ON events
  FOR ALL USING (true);

-- Create policies for event_members (allow all for now)
CREATE POLICY "Allow all access to event_members" ON event_members
  FOR ALL USING (true);

-- Enable Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE events;
ALTER PUBLICATION supabase_realtime ADD TABLE event_members;
```

## Step 5: Test Your Setup

1. Restart your app
2. Login
3. Create an event
4. Open app on another device
5. See the event appear instantly!

## What You Get:

✅ Real-time event syncing across all devices
✅ Live member count updates
✅ PostgreSQL database (more powerful than Firebase)
✅ Built-in authentication (optional)
✅ No permission issues
✅ Free tier: 500MB database, 2GB bandwidth

## Files Created:

- `client/lib/supabase.ts` - Supabase client
- `client/lib/supabaseEventsService.ts` - Event operations
- `client/hooks/useSupabaseEvents.ts` - React hooks
- Updated `HostMeetupScreen.tsx` - Uses Supabase

## Next Steps:

1. Add Supabase credentials to `.env`
2. Run the SQL schema
3. Test creating events
4. Enjoy real-time syncing! 🚀

## Troubleshooting:

**Events not syncing?**
- Check Supabase credentials in `.env`
- Verify tables are created
- Check Realtime is enabled in Supabase Dashboard

**Can't create events?**
- Check RLS policies are set
- Verify user is logged in with Firebase Auth
