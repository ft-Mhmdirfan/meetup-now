import { supabase } from './supabase';

export interface SupabaseEvent {
  id: string;
  title: string;
  description?: string;
  date: string;
  time: string;
  location: string;
  category?: string;
  group_size: number;
  member_count: number;
  host_id: string;
  host_name: string;
  created_at: string;
  updated_at: string;
}

export interface EventMember {
  id: string;
  event_id: string;
  user_id: string;
  user_name: string;
  joined_at: string;
}

export const supabaseEventsService = {
  // Create event
  async createEvent(event: {
    title: string;
    description?: string;
    date: string;
    time: string;
    location: string;
    category?: string;
    groupSize: number;
    hostId: string;
    hostName: string;
  }) {
    const { data, error } = await supabase
      .from('events')
      .insert({
        title: event.title,
        description: event.description,
        date: event.date,
        time: event.time,
        location: event.location,
        category: event.category,
        group_size: event.groupSize,
        member_count: 1,
        host_id: event.hostId,
        host_name: event.hostName,
      })
      .select()
      .single();

    if (error) {
      if ((error as any)?.code === "PGRST205") {
        // Helpful hint when the table hasn't been created yet
        throw new Error(
          'Supabase table "events" is missing. Run supabase/events_schema.sql in the Supabase SQL editor to create it.'
        );
      }
      throw error;
    }

    // Auto-join host as member
    await this.joinEvent(data.id, event.hostId, event.hostName);

    return data;
  },

  // Join event
  async joinEvent(eventId: string, userId: string, userName: string) {
    const { error: memberError } = await supabase
      .from('event_members')
      .insert({
        event_id: eventId,
        user_id: userId,
        user_name: userName,
      });

    if (memberError) throw memberError;

    // Increment member count
    const { error: updateError } = await supabase.rpc('increment_member_count', {
      event_id: eventId,
    });

    if (updateError) throw updateError;
  },

  // Leave event
  async leaveEvent(eventId: string, userId: string) {
    const { error: deleteError } = await supabase
      .from('event_members')
      .delete()
      .eq('event_id', eventId)
      .eq('user_id', userId);

    if (deleteError) throw deleteError;

    // Decrement member count
    const { error: updateError } = await supabase.rpc('decrement_member_count', {
      event_id: eventId,
    });

    if (updateError) throw updateError;
  },

  // Check if user is member
  async isMember(eventId: string, userId: string): Promise<boolean> {
    const { data, error } = await supabase
      .from('event_members')
      .select('id')
      .eq('event_id', eventId)
      .eq('user_id', userId)
      .single();

    return !error && !!data;
  },

  // Get all events
  async getEvents(): Promise<SupabaseEvent[]> {
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  // Get events this user has joined
  async getMemberships(userId: string): Promise<string[]> {
    const { data, error } = await supabase
      .from('event_members')
      .select('event_id')
      .eq('user_id', userId);

    if (error) throw error;
    return (data || []).map((row) => row.event_id);
  },

  // Get event members
  async getEventMembers(eventId: string): Promise<EventMember[]> {
    const { data, error } = await supabase
      .from('event_members')
      .select('*')
      .eq('event_id', eventId)
      .order('joined_at', { ascending: true });

    if (error) throw error;
    return data || [];
  },

  // Subscribe to events (real-time)
  subscribeToEvents(callback: (events: SupabaseEvent[]) => void) {
    // Initial fetch
    this.getEvents().then(callback);

    // Real-time subscription
    const channel = supabase
      .channel('events-channel')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'events' },
        () => {
          this.getEvents().then(callback);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  },

  // Subscribe to membership changes for a given user
  subscribeToMemberships(userId: string, callback: (eventIds: string[]) => void) {
    // Initial fetch
    this.getMemberships(userId).then(callback);

    const channel = supabase
      .channel(`event-members-${userId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'event_members',
          filter: `user_id=eq.${userId}`,
        },
        () => {
          this.getMemberships(userId).then(callback);
        }
      )
      .subscribe();

    return () => supabase.removeChannel(channel);
  },

  // Subscribe to single event (real-time)
  subscribeToEvent(eventId: string, callback: (event: SupabaseEvent | null) => void) {
    const fetchEvent = async () => {
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .eq('id', eventId)
        .single();

      callback(error ? null : data);
    };

    fetchEvent();

    const channel = supabase
      .channel(`event-${eventId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'events', filter: `id=eq.${eventId}` },
        fetchEvent
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  },
};
