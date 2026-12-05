import React, { useEffect, useState } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  LayoutChangeEvent,
  Platform,
  StyleSheet,
  View,
} from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";

import { useAppTheme } from "@/context/ThemeContext";
import { getAdjacentStep } from "@/utils/dailyEntries";

// How far a step slides while fading out or in; it is fully transparent here.
const FADE_DISTANCE = 160;
// A drag past this distance, or a flick faster than SWIPE_VELOCITY, changes step.
const SWIPE_DISTANCE = 80;
const SWIPE_VELOCITY = 600;
// Drag damping at either end of the flow, where there is no step to move to.
const EDGE_RESISTANCE = 0.25;
const EXIT_MS = 180;
const ENTER_MS = 240;
// The swipe up/down icon under each step.
const HINT_SIZE = 54;

type Direction = 1 | -1;

type SwipeFlowProps<S extends string> = {
  // Swiped through in order: up moves forward, down back.
  steps: readonly S[],
  initialStep: S,
  renderStep: (step: S) => React.ReactNode,
  // Runs as a swipe up leaves `step`, before the next step is shown; the
  // screen saves that step's draft here.
  onLeaveForward?: (step: S) => void,
  // Whether the last step shows its swipe-down icon (Gratitude's Done step
  // doesn't). Defaults to true.
  showLastStepHint?: boolean,
  // Steps laid out from the top of the screen (in normal flow, scrolling when
  // taller than it) instead of vertically centered, e.g. the Journal calendar.
  topAlignedSteps?: readonly S[],
};

// A vertical, swipe-driven sequence of steps (used by the Gratitude and
// Journal tabs). Each step fades and slides with the finger.
export default function SwipeFlow<S extends string>({
  steps,
  initialStep,
  renderStep,
  onLeaveForward,
  showLastStepHint = true,
  topAlignedSteps,
}: SwipeFlowProps<S>) {
  const { colors } = useAppTheme();
  const [ step, setStep ] = useState<S>(initialStep);

  const translateY = useSharedValue(0);
  const isTransitioning = useSharedValue(false);
  // Swipes only change step once the content is scrolled to the matching edge.
  const scrollY = useSharedValue(0);
  const contentHeight = useSharedValue(0);
  const viewportHeight = useSharedValue(0);
  const canDragUp = useSharedValue(true);
  const canDragDown = useSharedValue(true);
  // Set with each step change, so the new step enters from that side.
  const [ enteringFrom, setEnteringFrom ] = useState<Direction | null>(null);

  // Slide/fade the new step in from the side the swipe came from.
  useEffect(() => {
    if (enteringFrom === null) return;
    translateY.set(enteringFrom * FADE_DISTANCE);
    translateY.set(withTiming(0, { duration: ENTER_MS }, () => {
      isTransitioning.set(false);
    }));
  }, [step, enteringFrom, translateY, isTransitioning]);

  const next = getAdjacentStep(steps, step, 1);
  const prev = getAdjacentStep(steps, step, -1);
  const canGoNext = next !== null;
  const canGoPrev = prev !== null;

  // Runs on the JS thread once the current step has faded out.
  const commitStep = (direction: Direction) => {
    const target = direction === 1 ? next : prev;
    if (!target) {
      translateY.set(withTiming(0, { duration: ENTER_MS }));
      isTransitioning.set(false);
      return;
    }
    Keyboard.dismiss();
    if (direction === 1) onLeaveForward?.(step);

    setEnteringFrom(direction);
    scrollY.set(0);
    setStep(target);
  };

  const pan = Gesture.Pan()
    .activeOffsetY([-15, 15])
    .failOffsetX([-25, 25])
    .onStart(() => {
      const maxScroll = Math.max(0, contentHeight.get() - viewportHeight.get());
      canDragUp.set(scrollY.get() >= maxScroll - 1);
      canDragDown.set(scrollY.get() <= 1);
    })
    .onUpdate((event) => {
      if (isTransitioning.get()) return;
      const dy = event.translationY;
      // Moving away from an edge the content isn't at yet: let it scroll.
      if ((dy < 0 && !canDragUp.get()) || (dy > 0 && !canDragDown.get())) {
        translateY.set(0);
        return;
      }
      const canMove = dy < 0 ? canGoNext : canGoPrev;
      translateY.set(canMove ? dy : dy * EDGE_RESISTANCE);
    })
    .onEnd((event) => {
      if (isTransitioning.get()) return;
      const dy = translateY.get();
      const vy = event.velocityY;

      let direction: Direction | 0 = 0;
      if (dy < 0 && canGoNext && (dy < -SWIPE_DISTANCE || vy < -SWIPE_VELOCITY)) direction = 1;
      if (dy > 0 && canGoPrev && (dy > SWIPE_DISTANCE || vy > SWIPE_VELOCITY)) direction = -1;

      if (direction === 0) {
        translateY.set(withSpring(0, { damping: 18, stiffness: 180 }));
        return;
      }

      const dir = direction;
      isTransitioning.set(true);
      // Swiping up sends the step up and out; the next one rises from below.
      translateY.set(withTiming(-dir * FADE_DISTANCE, { duration: EXIT_MS }, (finished) => {
        if (finished) runOnJS(commitStep)(dir);
      }));
    });

  const scrollNative = Gesture.Native();
  pan.simultaneousWithExternalGesture(scrollNative);

  const onScroll = useAnimatedScrollHandler((event) => {
    scrollY.set(event.contentOffset.y);
  });

  const stepStyle = useAnimatedStyle(() => ({
    opacity: interpolate(Math.abs(translateY.get()), [0, FADE_DISTANCE], [1, 0], Extrapolation.CLAMP),
    transform: [{ translateY: translateY.get() }],
  }));

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <GestureDetector gesture={pan}>
        <View style={styles.container}>
          <GestureDetector gesture={scrollNative}>
            <Animated.ScrollView
              contentContainerStyle={[styles.content, topAlignedSteps?.includes(step) && styles.contentTop]}
              keyboardShouldPersistTaps="handled"
              bounces={false}
              onScroll={onScroll}
              scrollEventThrottle={16}
              onLayout={(e: LayoutChangeEvent) => viewportHeight.set(e.nativeEvent.layout.height)}
              onContentSizeChange={(_, height) => contentHeight.set(height)}
            >
              <Animated.View style={[styles.step, stepStyle]}>
                {renderStep(step)}
                {/* The last step points back down; every other step points up. */}
                {(canGoNext || showLastStepHint) && <MaterialCommunityIcons
                  name={canGoNext ? "gesture-swipe-up" : "gesture-swipe-down"}
                  size={HINT_SIZE}
                  color={colors.text}
                  style={styles.hint}
                  accessibilityLabel={canGoNext ? "Swipe up to continue" : "Swipe down to go back"}
                />}
              </Animated.View>
            </Animated.ScrollView>
          </GestureDetector>
        </View>
      </GestureDetector>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
  },
  contentTop: {
    justifyContent: "flex-start",
  },
  step: {
    alignItems: "center",
    justifyContent: "center",
    gap: 20,
  },
  hint: {
    marginTop: 24,
    opacity: 0.2,
  },
});
