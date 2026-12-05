import { Tabs } from "expo-router/js-tabs";
import Ionicons from "@expo/vector-icons/Ionicons";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";

import TabSwipe from "@/components/styled/TabSwipe";
import { DailyEntriesProvider } from "@/context/DailyEntriesContext";
import { useAppTheme } from "@/context/ThemeContext";

// The tab bar hands icons a color typed as React Native's internal ColorValue,
// which @expo/vector-icons' prop type rejects. At runtime it is a plain string,
// hence the `color as string` casts below.
// DailyEntriesProvider wraps the tabs so Gratitude and Journal share today's entry.
// TabSwipe wraps each tab so a horizontal swipe moves to the next/previous tab;
// the "shift" animation slides tabs in, whether swiped or tapped.
export default function TabLayout() {
  const { colors } = useAppTheme();

  return (
    <DailyEntriesProvider>
      <Tabs
        screenLayout={({ route, navigation, children }) => (
          <TabSwipe routeName={route.name} navigation={navigation}>
            {children}
          </TabSwipe>
        )}
        screenOptions={{
          headerShown: false,
          animation: "shift",
          tabBarStyle: { backgroundColor: colors.chrome, borderTopColor: colors.chrome },
          tabBarActiveTintColor: colors.text,
          tabBarInactiveTintColor: colors.secondary,
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: "Gratitude",
            tabBarIcon: ({ color, focused }) => (
              <MaterialCommunityIcons
                name={focused ? "hand-heart" : "hand-heart-outline"}
                color={color as string}
                size={24}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="journal"
          options={{
            title: "Journal",
            tabBarIcon: ({ color, focused }) => (
              <Ionicons
                name={focused ? "book" : "book-outline"}
                color={color as string}
                size={24}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="focus"
          options={{
            title: "Focus",
            tabBarIcon: ({ color, focused }) => (
              <Ionicons
                name={focused ? "radio-button-on" : "radio-button-on-outline"}
                color={color as string}
                size={24}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="games"
          options={{
            title: "Games",
            tabBarIcon: ({ color, focused }) => (
              <Ionicons
                name={focused ? "dice" : "dice-outline"}
                color={color as string}
                size={24}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="settings"
          options={{
            title: "Settings",
            tabBarIcon: ({ color, focused }) => (
              <Ionicons
                name={focused ? "settings" : "settings-outline"}
                color={color as string}
                size={24}
              />
            ),
          }}
        />
      </Tabs>
    </DailyEntriesProvider>
  );
}
