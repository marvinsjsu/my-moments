import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  Extrapolation,
  interpolate,
  SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

import { PLANT_GREEN, ThemeColors } from "@/constants/styles";
import { useThemedStyles } from "@/context/ThemeContext";

const WIDTH = 120;
const STEM_HEIGHT = 72;
const LEAF_WIDTH = 28;
const LEAF_HEIGHT = 14;
// One cycle: the plant grows over 0–1, holds, then fades out over END_HOLD–END.
const END_HOLD = 1.1;
const END = 1.25;
const CYCLE_MS = 2800;

type PlantLoaderProps = {
  // Grow once and stay grown (the Gratitude celebration) instead of looping.
  once?: boolean,
};

// A seedling growing out of a pot, on a loop while the daily quote loads, or
// once on the Gratitude celebration.
export default function PlantLoader({ once = false }: PlantLoaderProps) {
  const styles = useThemedStyles(makeStyles);
  const progress = useSharedValue(0);

  useEffect(() => {
    // The fade-out starts after 1, so stopping at 1 leaves the plant grown.
    progress.set(once
      ? withTiming(1, { duration: CYCLE_MS, easing: Easing.out(Easing.quad) })
      : withRepeat(withTiming(END, { duration: CYCLE_MS, easing: Easing.linear }), -1, false));
    return () => cancelAnimation(progress);
  }, [progress, once]);

  const plantStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.get(), [END_HOLD, END], [1, 0], Extrapolation.CLAMP),
  }));
  const stemStyle = useAnimatedStyle(() => ({
    transform: [{ scaleY: interpolate(progress.get(), [0, 0.5], [0, 1], Extrapolation.CLAMP) }],
  }));
  const lowerLeafStyle = useGrowStyle(progress, 0.3, 0.55, "-30deg");
  const upperLeafStyle = useGrowStyle(progress, 0.5, 0.75, "30deg");
  const budStyle = useGrowStyle(progress, 0.75, 1, "0deg");

  return (
    <View
      style={styles.container}
      accessible
      accessibilityRole={once ? "image" : "progressbar"}
      accessibilityLabel={once ? "A growing plant" : "Loading today's quote"}
    >
      <Animated.View style={[styles.plant, plantStyle]}>
        <Animated.View style={[styles.stem, stemStyle]} />
        <Animated.View style={[styles.leaf, styles.rightLeaf, lowerLeafStyle]} />
        <Animated.View style={[styles.leaf, styles.leftLeaf, upperLeafStyle]} />
        <Animated.View style={[styles.bud, budStyle]} />
      </Animated.View>
      <View style={styles.rim} />
      <View style={styles.pot} />
    </View>
  );
}

// Scales a part from nothing to full size between `from` and `to`.
function useGrowStyle(progress: SharedValue<number>, from: number, to: number, rotate: string) {
  return useAnimatedStyle(() => ({
    transform: [
      { rotate },
      { scale: interpolate(progress.get(), [from, to], [0, 1], Extrapolation.CLAMP) },
    ],
  }));
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    width: WIDTH,
    alignItems: "center",
    marginVertical: 20,
  },
  plant: {
    width: WIDTH,
    height: STEM_HEIGHT + 10,
  },
  stem: {
    position: "absolute",
    bottom: 0,
    left: WIDTH / 2 - 2,
    width: 4,
    height: STEM_HEIGHT,
    borderRadius: 2,
    backgroundColor: PLANT_GREEN,
    transformOrigin: "bottom",
  },
  leaf: {
    position: "absolute",
    width: LEAF_WIDTH,
    height: LEAF_HEIGHT,
    backgroundColor: PLANT_GREEN,
  },
  // Each leaf grows outward from the stem.
  rightLeaf: {
    left: WIDTH / 2,
    bottom: STEM_HEIGHT * 0.35,
    borderTopRightRadius: LEAF_HEIGHT,
    borderBottomLeftRadius: LEAF_HEIGHT,
    transformOrigin: "left bottom",
  },
  leftLeaf: {
    left: WIDTH / 2 - LEAF_WIDTH,
    bottom: STEM_HEIGHT * 0.6,
    borderTopLeftRadius: LEAF_HEIGHT,
    borderBottomRightRadius: LEAF_HEIGHT,
    transformOrigin: "right bottom",
  },
  bud: {
    position: "absolute",
    bottom: STEM_HEIGHT - 6,
    left: WIDTH / 2 - 7,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: PLANT_GREEN,
  },
  rim: {
    width: 68,
    height: 10,
    borderRadius: 3,
    backgroundColor: colors.text,
  },
  pot: {
    width: 54,
    height: 34,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    backgroundColor: colors.text,
    opacity: 0.85,
  },
});
