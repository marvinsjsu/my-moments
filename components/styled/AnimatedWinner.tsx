import React, { useEffect, useState } from "react";
import { Animated, StyleSheet } from "react-native";

import { getCelebration } from "@/utils/games";
import { ThemeColors } from "@/constants/styles";
import { useThemedStyles } from "@/context/ThemeContext";

type Props = {
  // The winner as it should read, e.g. `"x"` or `red`.
  winner: string;
};

// Random celebration that springs in after a short delay (MyMoment's AnimatedWinner).
// Render it only while there is a winner: a restart unmounts it, and the next win
// mounts a fresh one with a new phrase and an animation starting from scale 1.
export default function AnimatedWinner({ winner }: Props) {
  const styles = useThemedStyles(makeStyles);
  const [ scale ] = useState(() => new Animated.Value(1));
  const [ { phrase, emoji } ] = useState(() => getCelebration());

  useEffect(() => {
    const animation = Animated.sequence([
      Animated.delay(400),
      Animated.spring(scale, { toValue: 1.5, friction: 1.5, useNativeDriver: true }),
    ]);

    animation.start();
    return () => animation.stop();
  }, [scale]);

  return (
    <Animated.Text
      accessibilityLiveRegion="polite"
      style={[styles.label, { transform: [{ scale }] }]}
    >
      {winner} {phrase} {emoji}
    </Animated.Text>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  label: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.text,
  },
});
