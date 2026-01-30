import { generateId, Meetup, MeetupMember, saveMeetup } from "./storage";

const MOCK_NAMES = [
  "Alex",
  "Jordan",
  "Taylor",
  "Morgan",
  "Casey",
  "Riley",
  "Quinn",
  "Avery",
  "Jamie",
  "Drew",
];

const MOCK_LOCATIONS = [
  {
    name: "Central Park Cafe",
    address: "123 Park Avenue",
    latitude: 40.7829,
    longitude: -73.9654,
  },
  {
    name: "The Coffee House",
    address: "456 Main Street",
    latitude: 40.758,
    longitude: -73.9855,
  },
  {
    name: "Riverside Lounge",
    address: "789 River Road",
    latitude: 40.8,
    longitude: -73.96,
  },
  {
    name: "Downtown Bistro",
    address: "321 Commerce St",
    latitude: 40.71,
    longitude: -74.01,
  },
  {
    name: "Harbor View Terrace",
    address: "555 Waterfront Blvd",
    latitude: 40.69,
    longitude: -74.045,
  },
];

function getRandomItems<T>(arr: T[], count: number): T[] {
  const shuffled = [...arr].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

function generateMockMembers(
  currentUserId: string,
  currentUserName: string,
): MeetupMember[] {
  const otherMemberCount = Math.floor(Math.random() * 3) + 2;
  const randomNames = getRandomItems(MOCK_NAMES, otherMemberCount);

  const members: MeetupMember[] = [
    {
      id: currentUserId,
      displayName: currentUserName,
      avatarIndex: 0,
      hasArrived: false,
    },
  ];

  randomNames.forEach((name, index) => {
    members.push({
      id: generateId(),
      displayName: name,
      avatarIndex: (index % 2) + 1,
      hasArrived: false,
    });
  });

  return members;
}

export async function startMatching(
  userId: string,
  userName: string,
): Promise<Meetup> {
  const meetup: Meetup = {
    id: generateId(),
    status: "searching",
    members: [],
    location: MOCK_LOCATIONS[0],
    scheduledTime: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
    createdAt: new Date().toISOString(),
  };

  await saveMeetup(meetup);
  return meetup;
}

export async function simulateMatchFound(
  meetupId: string,
  userId: string,
  userName: string,
): Promise<Meetup> {
  const members = generateMockMembers(userId, userName);
  const location =
    MOCK_LOCATIONS[Math.floor(Math.random() * MOCK_LOCATIONS.length)];

  const meetup: Meetup = {
    id: meetupId,
    status: "matched",
    members,
    location,
    scheduledTime: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
    createdAt: new Date().toISOString(),
  };

  await saveMeetup(meetup);
  return meetup;
}

export async function confirmArrival(
  meetup: Meetup,
  userId: string,
): Promise<Meetup> {
  const updatedMembers = meetup.members.map((m) =>
    m.id === userId ? { ...m, hasArrived: true } : m,
  );

  const allArrived = updatedMembers.every((m) => m.hasArrived);

  const updatedMeetup: Meetup = {
    ...meetup,
    members: updatedMembers,
    status: allArrived ? "completed" : "active",
    completedAt: allArrived ? new Date().toISOString() : undefined,
  };

  await saveMeetup(updatedMeetup);
  return updatedMeetup;
}

export async function cancelMeetup(meetup: Meetup): Promise<Meetup> {
  const updatedMeetup: Meetup = {
    ...meetup,
    status: "cancelled",
    completedAt: new Date().toISOString(),
  };

  await saveMeetup(updatedMeetup);
  return updatedMeetup;
}

export function getActiveUsersCount(): number {
  return Math.floor(Math.random() * 20) + 5;
}

export function getEstimatedMatchTime(): string {
  const minutes = Math.floor(Math.random() * 5) + 1;
  return `~${minutes} min`;
}
