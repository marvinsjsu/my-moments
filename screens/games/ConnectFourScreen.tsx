import React, { useMemo, useState } from "react";
import { Animated, Dimensions, Pressable, StyleSheet, Text, View } from "react-native";
import { Stack } from "expo-router";

import HistoryButton from "@/components/buttons/HistoryButton";
import ResetButton from "@/components/buttons/ResetButton";
import { useGames } from "@/context/GamesContext";
import useWinningPop from "@/hooks/useWinningPop";
import {
  CONNECT_FOUR_COLS,
  CONNECT_FOUR_ROWS,
  ConnectFourBoard,
  createConnectFourBoard,
  getConnectFourWinner,
  getDropRow,
} from "@/utils/games";
import AnimatedWinner from "@/components/styled/AnimatedWinner";
import GradientBackground from "@/components/styled/GradientBackground";
import { CONNECT_FOUR_BOARD_COLOR, ThemeColors } from "@/constants/styles";
import { useThemedStyles } from "@/context/ThemeContext";

const BOARD_PADDING = 8;
const BOARD_WIDTH = Dimensions.get("window").width * 0.94;
const COLUMN_WIDTH = (BOARD_WIDTH - BOARD_PADDING * 2) / CONNECT_FOUR_COLS;
const CELL_SIZE = COLUMN_WIDTH * 0.86;
// Kept small so neighboring chips don't overlap much at the peak of the pop.
const WINNING_CHIP_SCALE = 1.15;

const cellIndex = (row: number, col: number) => row * CONNECT_FOUR_COLS + col;

export default function ConnectFourScreen() {
  const styles = useThemedStyles(makeStyles);
  const { addMatch } = useGames();
  const [ board, setBoard ] = useState<ConnectFourBoard>(createConnectFourBoard);
  const [ activePlayer, setActivePlayer ] = useState("red");

  const winner = useMemo(() => getConnectFourWinner(board), [board]);
  const isDraw = winner === null && board[0].every((cell) => cell !== null);
  const isOver = winner !== null || isDraw;
  const chipScales = useWinningPop(
    CONNECT_FOUR_ROWS * CONNECT_FOUR_COLS,
    winner?.positions.map(({ row, col }) => cellIndex(row, col)) ?? [],
    WINNING_CHIP_SCALE
  );

  const handlePressColumn = (column: number) => {
    if (isOver) return;

    const row = getDropRow(board, column);
    if (row === -1) return; // column is full

    const nextBoard = board.map((r) => [...r]);
    nextBoard[row][column] = activePlayer;

    setBoard(nextBoard);
    setActivePlayer(activePlayer === "red" ? "yellow" : "red");

    // Record the result once, on the move that ends the game.
    const nextWinner = getConnectFourWinner(nextBoard);
    if (nextWinner) {
      addMatch("connect-four", nextWinner.player);
    } else if (nextBoard[0].every((cell) => cell !== null)) {
      addMatch("connect-four", null);
    }
  };

  const handlePressRestart = () => {
    setBoard(createConnectFourBoard());
    setActivePlayer("red");
  };

  return (
    <GradientBackground style={styles.container}>
      <Stack.Screen options={{ title: "connect-four", headerRight: () => <HistoryButton game="connect-four" /> }} />
      <View style={styles.banner}>
        {winner ? (
          <AnimatedWinner winner={winner.player} />
        ) : (
          <>
            {!isDraw && <View style={[styles.chip, { backgroundColor: activePlayer }]} />}
            <Text style={styles.bannerText} accessibilityLiveRegion="polite">
              {isDraw ? "no winner 😔" : `${activePlayer}'s turn`}
            </Text>
          </>
        )}
      </View>
      <View style={styles.board}>
        {Array.from({ length: CONNECT_FOUR_COLS }, (_, column) => (
          <Pressable
            key={column}
            accessibilityRole="button"
            accessibilityLabel={`Drop a coin in column ${column + 1}`}
            style={styles.column}
            onPress={() => handlePressColumn(column)}
          >
            {Array.from({ length: CONNECT_FOUR_ROWS }, (_, row) => {
              const value = board[row][column];
              const isWinning = winner?.positions.some(
                (position) => position.row === row && position.col === column
              );

              return (
                <Animated.View
                  key={row}
                  style={[
                    styles.cell,
                    value !== null && { backgroundColor: value },
                    isWinning && styles.winningCell,
                    { transform: [{ scale: chipScales[cellIndex(row, column)] }] },
                  ]}
                />
              );
            })}
          </Pressable>
        ))}
      </View>
      <View style={styles.controls}>
        <ResetButton onPress={handlePressRestart} disabled={!isOver} />
      </View>
    </GradientBackground>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 32,
  },
  banner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    height: 36,
  },
  bannerText: {
    fontSize: 24,
    fontWeight: "bold",
    color: colors.text,
  },
  chip: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "white",
  },
  board: {
    flexDirection: "row",
    width: BOARD_WIDTH,
    padding: BOARD_PADDING,
    borderRadius: 8,
    backgroundColor: CONNECT_FOUR_BOARD_COLOR,
  },
  column: {
    width: COLUMN_WIDTH,
    alignItems: "center",
    paddingVertical: 2,
    gap: 4,
  },
  cell: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    borderRadius: CELL_SIZE / 2,
    borderWidth: 2,
    borderColor: colors.chrome,
    backgroundColor: "white",
  },
  winningCell: {
    borderColor: "white",
    borderWidth: 4,
  },
  controls: {
    height: 80,
    justifyContent: "center",
  },
});
