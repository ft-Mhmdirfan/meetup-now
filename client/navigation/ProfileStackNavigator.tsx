import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import ProfileWithBanner from "@/screens/ProfileWithBanner";
import EditProfileScreen from "@/screens/EditProfileScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";
import { ProfileProvider } from "@/context/ProfileContext";

export type ProfileStackParamList = {
  Profile: undefined;
  EditProfile: undefined;
};

const Stack = createNativeStackNavigator<ProfileStackParamList>();

export default function ProfileStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <ProfileProvider>
      <Stack.Navigator screenOptions={screenOptions}>
        <Stack.Screen
          name="Profile"
          component={ProfileWithBanner}
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="EditProfile"
          component={EditProfileScreen}
          options={{
            headerShown: false,
          }}
        />
      </Stack.Navigator>
    </ProfileProvider>
  );
}
