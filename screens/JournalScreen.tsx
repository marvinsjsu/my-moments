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

import DailyQuote from "@/components/styled/DailyQuote";
import GradientBackground from "@/components/styled/GradientBackground";
import { SansProText } from "@/components/styled/SansProText";
import ThoughtsCalendar from "@/components/styled/ThoughtsCalendar";
import GratitudeForm from "@/components/forms/journal/GratitudeForm";
import JournalForm from "@/components/forms/journal/JournalForm";
import { ThoughtsProvider, useThoughts } from "@/context/ThoughtsContext";
import { JournalSteps } from "@/constants";
import { GratitudeFormData, ThoughtEntry } from "@/types/data";
import { EMPTY_GRATITUDE, getAdjacentStep, getInitialStep } from "@/utils/thoughts";
import { getDate } from "@/utils/time";

// How far a step slides while fading out or in; it is fully transparent here.
const FADE_DISTANCE = 160;
// A drag past this distance, or a flick faster than SWIPE_VELOCITY, changes step.
const SWIPE_DISTANCE = 80;
const SWIPE_VELOCITY = 600;
// Drag damping at either end of the flow, where there is no step to move to.
const EDGE_RESISTANCE = 0.25;
const EXIT_MS = 180;
const ENTER_MS = 240;

type Direction = 1 | -1;

// Waits for the stored entries, then mounts the flow so its initial step and
// drafts can be read from today's entry.
function ThoughtsFlow() {
  const { entries, isLoaded } = useThoughts();
  return (
    <GradientBackground>
      {isLoaded && <StepFlow today={entries[getDate()]} />}
    </GradientBackground>
  );
}

function StepFlow({ today }: { today?: ThoughtEntry }) {
  const { entries, saveGratitude, saveJournal } = useThoughts();
  // Resumes where today's entry left off.
  const [ step, setStep ] = useState<JournalSteps>(() => getInitialStep(today));
  // Today's values as typed, prefilled from what is saved; persisted when the
  // user swipes up past the step.
  const [ gratitudeDraft, setGratitudeDraft ] = useState<GratitudeFormData>(
    () => today?.gratitude ?? EMPTY_GRATITUDE
  );
  const [ journalDraft, setJournalDraft ] = useState(() => today?.journal ?? "");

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

  const next = getAdjacentStep(step, 1);
  const prev = getAdjacentStep(step, -1);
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

    if (direction === 1) {
      if (step === JournalSteps.Gratitude) saveGratitude(gratitudeDraft);
      if (step === JournalSteps.Journal) saveJournal(journalDraft);
    }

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

  const renderStep = () => {
    switch (step) {
      case JournalSteps.Start:
        return <DailyQuote />;
      case JournalSteps.Gratitude:
        return <GratitudeForm values={gratitudeDraft} onChange={setGratitudeDraft} />;
      case JournalSteps.Journal:
        return <JournalForm value={journalDraft} onChange={setJournalDraft} />;
      case JournalSteps.Calendar:
        return <ThoughtsCalendar entries={entries} />;
    }
  };

  const hint = canGoNext ? "↑  Swipe up to continue" : "↓  Swipe down to edit today";

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <GestureDetector gesture={pan}>
        <View style={styles.container}>
          <GestureDetector gesture={scrollNative}>
            <Animated.ScrollView
              contentContainerStyle={styles.content}
              keyboardShouldPersistTaps="handled"
              bounces={false}
              onScroll={onScroll}
              scrollEventThrottle={16}
              onLayout={(e: LayoutChangeEvent) => viewportHeight.set(e.nativeEvent.layout.height)}
              onContentSizeChange={(_, height) => contentHeight.set(height)}
            >
              <Animated.View style={[styles.step, stepStyle]}>
                {renderStep()}
                <SansProText style={styles.hint}>{hint}</SansProText>
              </Animated.View>
            </Animated.ScrollView>
          </GestureDetector>
        </View>
      </GestureDetector>
    </KeyboardAvoidingView>
  );
}

export default function JournalScreen() {
  return (
    <ThoughtsProvider>
      <ThoughtsFlow />
    </ThoughtsProvider>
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
  step: {
    alignItems: "center",
    justifyContent: "center",
    gap: 20,
  },
  hint: {
    marginTop: 24,
    fontSize: 14,
    opacity: 0.7,
  },
});
