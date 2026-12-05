import React from "react";
import { Pressable } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

import { PRIMARY_YELLOW } from "@/constants/styles";

import { GameType } from "@/types/data";

// Header button that opens the match history for a game.
export default function HistoryButton({ game }: { game: GameType }) {
  const router = useRouter();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Match history"
      hitSlop={12}
      onPress={() => router.push({ pathname: "/games/match-history", params: { game } })}
    >
      <MaterialCommunityIcons name="history" size={26} color={PRIMARY_YELLOW} />
    </Pressable>
  );
}
