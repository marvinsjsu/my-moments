import { useEffect, useState } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  interpolate,
  SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";

import { CONFETTI_COLORS } from "@/constants/styles";

const PIECE_COUNT = 60;
const FALL_MS = 2600;
const MAX_DELAY_MS = 700;

type Piece = {
  x: number,
  width: number,
  height: number,
  color: string,
  delay: number,
  // Horizontal sway, in px, and full turns while falling.
  drift: number,
  spin: number,
};

const makePieces = (screenWidth: number): Piece[] =>
  Array.from({ length: PIECE_COUNT }, (_, i) => ({
    x: Math.random() * screenWidth,
    width: 6 + Math.random() * 6,
    height: 10 + Math.random() * 8,
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    delay: Math.random() * MAX_DELAY_MS,
    drift: (Math.random() - 0.5) * 120,
    spin: (Math.random() - 0.5) * 4,
  }));

// A burst of confetti falling across the whole screen, played once on mount.
// Remount it (e.g. with a new `key`) to play it again. It ignores touches and
// is hidden from screen readers.
export default function Confetti() {
  const { width, height } = useWindowDimensions();
  const [ pieces ] = useState(() => makePieces(width));

  return (
    <View
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {pieces.map((piece, i) => (
        <ConfettiPiece key={i} piece={piece} screenHeight={height} />
      ))}
    </View>
  );
}

function ConfettiPiece({ piece, screenHeight }: { piece: Piece, screenHeight: number }) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.set(withDelay(piece.delay, withTiming(1, { duration: FALL_MS, easing: Easing.in(Easing.quad) })));
    return () => cancelAnimation(progress);
  }, [progress, piece.delay]);

  const style = usePieceStyle(progress, piece, screenHeight);

  return (
    <Animated.View
      style={[
        styles.piece,
        { left: piece.x, width: piece.width, height: piece.height, backgroundColor: piece.color },
        style,
      ]}
    />
  );
}

function usePieceStyle(progress: SharedValue<number>, piece: Piece, screenHeight: number) {
  return useAnimatedStyle(() => {
    const p = progress.get();
    return {
      // Hidden until it starts falling, so the delayed pieces don't wait in view.
      opacity: p === 0 ? 0 : 1,
      transform: [
        { translateY: interpolate(p, [0, 1], [-40, screenHeight + 40]) },
        { translateX: Math.sin(p * Math.PI * 2) * piece.drift },
        { rotate: `${p * piece.spin * 360}deg` },
      ],
    };
  });
}

const styles = StyleSheet.create({
  piece: {
    position: "absolute",
    top: 0,
    borderRadius: 2,
  },
});
