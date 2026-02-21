import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import NewHomeScreen from "@/screens/NewHomeScreen";
import HostMeetupScreen from "@/screens/HostMeetupScreen";
import { HeaderTitle } from "@/components/HeaderTitle";
import { useScreenOptions } from "@/hooks/useScreenOptions";

export type HomeStackParamList = {
  Home: undefined;
  HostMeetup: undefined;
};

const Stack = createNativeStackNavigator<HomeStackParamList>();

export default function HomeStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Home"
        component={NewHomeScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="HostMeetup"
        component={HostMeetupScreen}
        options={{
          headerTitle: "Host a Meetup",
        }}
      />
    </Stack.Navigator>
  );
}
