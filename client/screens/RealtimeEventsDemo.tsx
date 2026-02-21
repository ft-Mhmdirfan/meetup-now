import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRealtimeEvents } from '../hooks/useRealtimeEvents';
import { realtimeEventsService } from '../lib/realtimeEventsService';
import { auth } from '../lib/firebase';
import { Feather } from '@expo/vector-icons';

export default function RealtimeEventsDemo() {
  const { events, loading } = useRealtimeEvents();
  const [joining, setJoining] = useState<string | null>(null);

  const handleJoinEvent = async (eventId: string) => {
    const user = auth.currentUser;
    if (!user) {
      Alert.alert('Error', 'Please login first');
      return;
    }

    setJoining(eventId);
    try {
      const isMember = await realtimeEventsService.isMember(eventId, user.uid);
      
      if (isMember) {
        await realtimeEventsService.leaveEvent(eventId, user.uid);
      } else {
        await realtimeEventsService.joinEvent(
          eventId,
          user.uid,
          user.displayName || user.email || 'Anonymous'
        );
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to update membership');
    } finally {
      setJoining(null);
    }
  };

  const createSampleEvent = async () => {
    const eventId = `event_${Date.now()}`;
    await realtimeEventsService.createEvent({
      id: eventId,
      title: 'Coffee & Chai',
      description: 'Join us for coffee and conversation',
      date: new Date().toISOString().split('T')[0],
      time: '10:00 AM',
      location: 'Local Cafe',
    });
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Real-Time Events</Text>
        <TouchableOpacity style={styles.addButton} onPress={createSampleEvent}>
          <Feather name="plus" size={24} color="#FFF" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={events}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.eventCard}>
            <View style={styles.eventHeader}>
              <Text style={styles.eventTitle}>{item.title}</Text>
              <View style={styles.memberBadge}>
                <Feather name="users" size={16} color="#007AFF" />
                <Text style={styles.memberCount}>{item.memberCount}</Text>
              </View>
            </View>
            
            {item.description && (
              <Text style={styles.eventDescription}>{item.description}</Text>
            )}
            
            <View style={styles.eventDetails}>
              <View style={styles.detailRow}>
                <Feather name="calendar" size={14} color="#666" />
                <Text style={styles.detailText}>{item.date}</Text>
              </View>
              <View style={styles.detailRow}>
                <Feather name="clock" size={14} color="#666" />
                <Text style={styles.detailText}>{item.time}</Text>
              </View>
              <View style={styles.detailRow}>
                <Feather name="map-pin" size={14} color="#666" />
                <Text style={styles.detailText}>{item.location}</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.joinButton}
              onPress={() => handleJoinEvent(item.id)}
              disabled={joining === item.id}
            >
              {joining === item.id ? (
                <ActivityIndicator size="small" color="#FFF" />
              ) : (
                <Text style={styles.joinButtonText}>
                  {auth.currentUser && item.members?.[auth.currentUser.uid]
                    ? 'Leave Event'
                    : 'Join Event'}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No events yet</Text>
            <Text style={styles.emptySubtext}>Tap + to create one</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  eventCard: {
    backgroundColor: '#FFF',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  eventHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  eventTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
  },
  memberBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
  },
  memberCount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
  },
  eventDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  eventDetails: {
    gap: 8,
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailText: {
    fontSize: 14,
    color: '#666',
  },
  joinButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  joinButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  empty: {
    alignItems: 'center',
    marginTop: 100,
  },
  emptyText: {
    fontSize: 18,
    color: '#999',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#CCC',
  },
});
