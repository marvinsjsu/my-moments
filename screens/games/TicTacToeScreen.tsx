import React, { useMemo, useState } from "react";
import { Animated, Dimensions, Pressable, StyleSheet, Text, View } from "react-native";
import { Stack } from "expo-router";

import HistoryButton from "@/components/buttons/HistoryButton";
import ResetButton from "@/components/buttons/ResetButton";
import { useGames } from "@/context/GamesContext";
import useWinningPop from "@/hooks/useWinningPop";
import { Cell, getTicTacToeWinner } from "@/utils/games";
import AnimatedWinner from "@/components/styled/AnimatedWinner";
import GradientBackground from "@/components/styled/GradientBackground";
import { PRIMARY_YELLOW } from "@/constants/styles";

const BOARD_SIZE = Math.min(320, Dimensions.get("window").width * 0.9);
const CELL_SIZE = BOARD_SIZE / 3;

const emptyBoard = (): Cell[] => new Array<Cell>(9).fill(null);

export default function TicTacToeScreen() {
  const { addMatch } = useGames();
  const [ cells, setCells ] = useState<Cell[]>(emptyBoard);
  const [ activePlayer, setActivePlayer ] = useState("x");

  const winner = useMemo(() => getTicTacToeWinner(cells), [cells]);
  const isDraw = winner === null && cells.every((cell) => cell !== null);
  const isOver = winner !== null || isDraw;
  const cellScales = useWinningPop(9, winner?.indices ?? []);

  const handlePressCell = (index: number) => {
    if (isOver || cells[index]) return;

    const nextCells = cells.map((cell, i) => (i === index ? activePlayer : cell));
    const nextWinner = getTicTacToeWinner(nextCells);

    setCells(nextCells);
    setActivePlayer(activePlayer === "x" ? "o" : "x");

    // Record the result once, on the move that ends the game.
    if (nextWinner) {
      addMatch("tic-tac-toe", nextWinner.player);
    } else if (nextCells.every((cell) => cell !== null)) {
      addMatch("tic-tac-toe", null);
    }
  };

  const handlePressRestart = () => {
    setCells(emptyBoard());
    setActivePlayer("x");
  };

  return (
    <GradientBackground style={styles.container}>
      <Stack.Screen options={{ title: "tic-tac-toe", headerRight: () => <HistoryButton game="tic-tac-toe" /> }} />
      <View style={styles.banner}>
        {winner ? (
          <AnimatedWinner winner={`"${winner.player}"`} />
        ) : (
          <Text style={styles.bannerText} accessibilityLiveRegion="polite">
            {isDraw ? "no winner 😔" : `${activePlayer} moves`}
          </Text>
        )}
      </View>
      <View style={styles.board}>
        {cells.map((value, index) => {
          const isWinningCell = winner?.indices.includes(index) ?? false;

          return (
            <Pressable
              key={index}
              accessibilityRole="button"
              accessibilityLabel={`Cell ${index + 1}${value ? `, ${value}` : ", empty"}`}
              style={[styles.cell, isWinningCell && styles.winningCell]}
              onPress={() => handlePressCell(index)}
            >
              <Animated.Text style={[styles.mark, { transform: [{ scale: cellScales[index] }] }]}>
                {value}
              </Animated.Text>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.controls}>
        <ResetButton onPress={handlePressRestart} disabled={!isOver} />
      </View>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 32,
  },
  banner: {
    height: 36,
    justifyContent: "center",
  },
  bannerText: {
    fontSize: 24,
    fontWeight: "bold",
    color: PRIMARY_YELLOW,
  },
  board: {
    flexDirection: "row",
    flexWrap: "wrap",
    width: BOARD_SIZE,
    height: BOARD_SIZE,
    borderWidth: 1,
    borderColor: PRIMARY_YELLOW,
    borderRadius: 8,
    overflow: "hidden",
  },
  cell: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: PRIMARY_YELLOW,
  },
  winningCell: {
    backgroundColor: "rgba(255, 211, 61, 0.2)",
  },
  mark: {
    fontSize: 40,
    fontWeight: "bold",
    color: PRIMARY_YELLOW,
  },
  controls: {
    height: 80,
    justifyContent: "center",
  },
});
