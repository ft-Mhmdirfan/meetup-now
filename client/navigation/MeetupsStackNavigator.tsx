import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import MeetupsScreen from "@/screens/MeetupsScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";

export type MeetupsStackParamList = {
  Meetups: undefined;
};

const Stack = createNativeStackNavigator<MeetupsStackParamList>();

export default function MeetupsStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Meetups"
        component={MeetupsScreen}
        options={{
          title: "My Meetups",
        }}
      />
    </Stack.Navigator>
  );
}
