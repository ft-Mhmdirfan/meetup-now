import React, { createContext, useContext, useState, ReactNode } from "react";

interface ProfileData {
  name: string;
  username: string;
  location: string;
  bio: string;
  profilePhoto: string;
  bannerImage: string;
  joinDate: string;
  meetups: number;
  friends: number;
  reputation: number;
  isVerified: boolean;
  interests: string[];
}

interface ProfileContextType {
  profileData: ProfileData;
  updateProfile: (data: Partial<ProfileData>) => void;
}

const ProfileContext = createContext<ProfileContextType | undefined>(undefined);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profileData, setProfileData] = useState<ProfileData>({
    name: "Alex Mitchell",
    username: "alexmitchell",
    location: "San Francisco, CA",
    bio: "Coffee lover ☕, outdoor enthusiast 🌲- Based in SF, always up for meeting new people!",
    profilePhoto: "",
    bannerImage: "",
    joinDate: "Jan 2024",
    meetups: 36,
    friends: 120,
    reputation: 256,
    isVerified: true,
    interests: ["Coffee Meetups", "City Walks", "Tech Talks"],
  });

  const updateProfile = (data: Partial<ProfileData>) => {
    setProfileData(prev => ({ ...prev, ...data }));
  };

  return (
    <ProfileContext.Provider value={{ profileData, updateProfile }}>
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const context = useContext(ProfileContext);
  if (!context) {
    throw new Error("useProfile must be used within a ProfileProvider");
  }
  return context;
}