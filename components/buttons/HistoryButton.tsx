import React from "react";
import { Pressable } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

import { useAppTheme } from "@/context/ThemeContext";

import { GameType } from "@/types/data";

// Header button that opens the match history for a game. Tic-Tac-Toe's history
// is an entry in its drawer; the other games use the shared match-history route.
export default function HistoryButton({ game }: { game: GameType }) {
  const { colors } = useAppTheme();
  const router = useRouter();

  const handlePress = () => {
    if (game === "tic-tac-toe") {
      router.navigate("/games/tic-tac-toe/match-history");
    } else {
      router.push({ pathname: "/games/match-history", params: { game } });
    }
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Match history"
      hitSlop={12}
      onPress={handlePress}
    >
      <MaterialCommunityIcons name="history" size={26} color={colors.text} />
    </Pressable>
  );
}
