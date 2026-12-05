import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Drawer, DrawerToggleButton } from "expo-router/drawer";

import { CHROME_COLOR, PRIMARY_YELLOW } from "@/constants/styles";

// The games Stack hides its header for this route, so this header needs its own
// way back to the games list next to the drawer toggle.
function HeaderLeft() {
  const router = useRouter();

  return (
    <View style={styles.headerLeft}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back to games"
        hitSlop={12}
        onPress={() => router.dismissTo("/games")}
      >
        <MaterialCommunityIcons name="chevron-left" size={32} color={PRIMARY_YELLOW} />
      </Pressable>
      <DrawerToggleButton tintColor={PRIMARY_YELLOW} accessibilityLabel="Open tic-tac-toe menu" />
    </View>
  );
}

// Tic-Tac-Toe has its own drawer with the game and its match history, as in MyMoment.
export default function TicTacToeLayout() {
  return (
    <Drawer
      screenOptions={{
        headerStyle: { backgroundColor: CHROME_COLOR },
        headerTintColor: PRIMARY_YELLOW,
        headerTitleStyle: { color: PRIMARY_YELLOW, fontSize: 18 },
        headerShadowVisible: false,
        headerLeft: () => <HeaderLeft />,
        drawerStyle: { width: 250, backgroundColor: CHROME_COLOR },
        drawerContentStyle: { paddingTop: 50 },
        drawerActiveTintColor: PRIMARY_YELLOW,
        drawerInactiveTintColor: PRIMARY_YELLOW,
        drawerActiveBackgroundColor: "rgba(255, 211, 61, 0.15)",
        drawerLabelStyle: { fontSize: 18 },
      }}
    >
      <Drawer.Screen name="index" options={{ title: "tic-tac-toe", drawerLabel: "game" }} />
      <Drawer.Screen
        name="match-history"
        options={{ title: "tic-tac-toe history", drawerLabel: "game history" }}
      />
    </Drawer>
  );
}

const styles = StyleSheet.create({
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
});
