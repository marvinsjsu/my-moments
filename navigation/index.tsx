import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { NavigationContainer, DefaultTheme, DarkTheme } from "@react-navigation/native";
import { ColorSchemeName } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { MaterialIcons } from '@expo/vector-icons';

import FocusScreen from "../screens/FocusScreen";
import JournalScreen from "../screens/JournalScreen";

import { COLORS } from "../theme/colors";

const defaultScreenOptions = {
  headerShown: false,
  // unmountOnBlur: true, // allow screens to be destroyed when inactive
};

const Stack = createNativeStackNavigator();

type NavigationProps = {
  colorScheme: ColorSchemeName | null | undefined,
};

function RootNavigator({ colorScheme }: NavigationProps) {
  const theme = colorScheme === "light"
    ? DefaultTheme
    : DarkTheme;

  return (
    <NavigationContainer theme={theme}>
      <Stack.Navigator>
        <Stack.Screen
          component={BottomTabNavigator}
          options={defaultScreenOptions}
          name="Root"
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const BottomTab = createBottomTabNavigator();

function BottomTabNavigator() {
  return (
    <BottomTab.Navigator initialRouteName="Journal">
      <BottomTab.Screen
        component={JournalScreen}
        options={{
          ...defaultScreenOptions,
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="journal-outline"
              color={color}
              size={size}
            />
          ),
        }}
        name="Journal"
      />
      <BottomTab.Screen
        component={FocusScreen}
        options={{
          ...defaultScreenOptions,
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons
              name="center-focus-weak"
              color={color}
              size={size}
            />
          ),
        }}
        name="Focus"
      />
    </BottomTab.Navigator>
  );
}

export default function Navigation({ colorScheme }: NavigationProps) {
  return (
    <RootNavigator colorScheme={colorScheme} />
  );
}
