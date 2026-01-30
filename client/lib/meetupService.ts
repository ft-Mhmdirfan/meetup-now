import { 
  collection, 
  addDoc, 
  getDocs, 
  doc, 
  getDoc, 
  updateDoc, 
  deleteDoc,
  query,
  where,
  orderBy 
} from 'firebase/firestore';
import { db } from './firebase';

export interface Meetup {
  id?: string;
  title: string;
  description: string;
  date: string;
  location: string;
  createdBy: string;
  attendees: string[];
  maxAttendees: number;
  createdAt: string;
}

const MEETUPS_COLLECTION = 'meetups';

export const createMeetup = async (meetup: Omit<Meetup, 'id'>) => {
  const docRef = await addDoc(collection(db, MEETUPS_COLLECTION), meetup);
  return docRef.id;
};

export const getMeetups = async (): Promise<Meetup[]> => {
  const q = query(collection(db, MEETUPS_COLLECTION), orderBy('createdAt', 'desc'));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  } as Meetup));
};

export const getMeetup = async (id: string): Promise<Meetup | null> => {
  const docRef = doc(db, MEETUPS_COLLECTION, id);
  const docSnap = await getDoc(docRef);
  
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as Meetup;
  }
  return null;
};

export const joinMeetup = async (meetupId: string, userId: string) => {
  const meetupRef = doc(db, MEETUPS_COLLECTION, meetupId);
  const meetup = await getMeetup(meetupId);
  
  if (meetup && !meetup.attendees.includes(userId)) {
    await updateDoc(meetupRef, {
      attendees: [...meetup.attendees, userId]
    });
  }
};

export const leaveMeetup = async (meetupId: string, userId: string) => {
  const meetupRef = doc(db, MEETUPS_COLLECTION, meetupId);
  const meetup = await getMeetup(meetupId);
  
  if (meetup) {
    await updateDoc(meetupRef, {
      attendees: meetup.attendees.filter(id => id !== userId)
    });
  }
};