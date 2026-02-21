import { useState, useEffect } from 'react';
import { supabaseEventsService, SupabaseEvent } from '../lib/supabaseEventsService';

export function useSupabaseEvents() {
  const [events, setEvents] = useState<SupabaseEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = supabaseEventsService.subscribeToEvents((updatedEvents) => {
      setEvents(updatedEvents);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  return { events, loading };
}

export function useSupabaseEvent(eventId: string) {
  const [event, setEvent] = useState<SupabaseEvent | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!eventId) return;

    const unsubscribe = supabaseEventsService.subscribeToEvent(eventId, (updatedEvent) => {
      setEvent(updatedEvent);
      setLoading(false);
    });

    return unsubscribe;
  }, [eventId]);

  return { event, loading };
}
