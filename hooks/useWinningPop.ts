import { useEffect, useState } from "react";
import { Animated } from "react-native";

// One scale value per board cell. When `winningIndices` is non-empty, the winning
// cells spring to `toValue` one after another (MyMoment's staggered pop); when it
// empties again (restart), every value is reset to 1.
export default function useWinningPop(
  cellCount: number,
  winningIndices: number[],
  toValue = 1.5
): Animated.Value[] {
  const [ scales ] = useState(() =>
    Array.from({ length: cellCount }, () => new Animated.Value(1))
  );
  const winningKey = winningIndices.join(",");

  useEffect(() => {
    if (winningIndices.length === 0) {
      scales.forEach((scale) => scale.setValue(1));
      return;
    }

    const animation = Animated.stagger(
      100,
      winningIndices.map((index) =>
        Animated.spring(scales[index], { toValue, friction: 1.5, useNativeDriver: true })
      )
    );

    animation.start();
    return () => animation.stop();
    // winningKey stands in for winningIndices, whose identity changes every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [winningKey, scales, toValue]);

  return scales;
}
