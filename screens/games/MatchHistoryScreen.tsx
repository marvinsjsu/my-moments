import React from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Stack, useLocalSearchParams } from "expo-router";

import Accordion from "@/components/styled/Accordion";
import { useGames } from "@/context/GamesContext";
import { groupMatchesByDay } from "@/utils/games";
import GradientBackground from "@/components/styled/GradientBackground";
import { ThemeColors } from "@/constants/styles";
import { useAppTheme, useThemedStyles } from "@/context/ThemeContext";

import { GameType } from "@/types/data";

// Shared by the games Stack route (game from the `game` search param) and the
// Tic-Tac-Toe drawer route (game passed as a prop).
export default function MatchHistoryScreen({ game: gameProp }: { game?: GameType }) {
  const styles = useThemedStyles(makeStyles);
  const { colors } = useAppTheme();
  const { game: gameParam } = useLocalSearchParams<{ game?: string }>();
  const game: GameType = gameProp ?? (gameParam === "connect-four" ? "connect-four" : "tic-tac-toe");
  const { history, clearHistory } = useGames();
  const sections = groupMatchesByDay(history, game);

  const handlePressClear = () => {
    Alert.alert(
      "Clear match history?",
      `This deletes all ${game} matches and cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: () => clearHistory(game) },
      ]
    );
  };

  return (
    <GradientBackground style={styles.container}>
      <Stack.Screen options={{ title: `${game} history` }} />
      {sections.length > 0 ? (
        <ScrollView contentContainerStyle={styles.list}>
          <Accordion items={sections} />
        </ScrollView>
      ) : (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No matches played yet.</Text>
        </View>
      )}
      {sections.length > 0 && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Clear match history"
          onPress={handlePressClear}
          style={styles.clear}
        >
          <MaterialCommunityIcons name="trash-can-outline" size={28} color={colors.text} />
        </Pressable>
      )}
    </GradientBackground>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    flex: 1,
  },
  list: {
    padding: 20,
  },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: {
    fontSize: 20,
    color: colors.text,
  },
  clear: {
    alignSelf: "center",
    padding: 24,
  },
});
