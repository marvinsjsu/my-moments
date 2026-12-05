import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

import DailyQuote from "../components/styled/DailyQuote";
import PressableText from "../components/styled/PressableText";
import ThoughtsCalendar from "../components/styled/ThoughtsCalendar";
import GratitudeForm from "../components/forms/journal/GratitudeForm";
import JournalForm from "../components/forms/journal/JournalForm";
import { ThoughtsProvider, useThoughts } from "../context/ThoughtsContext";

import { GratitudeFormData, JournalFormData, ThoughtEntry } from "../types/data";

import { JournalSteps } from "../constants";
import GradientBackground from "../components/styled/GradientBackground";
import { getDate } from "../utils/time";

const TRANSITION_MS = 200;
const SLIDE_DISTANCE = 30;

// Resumes where today's entry left off: nothing saved -> quote, gratitude
// saved -> journal, journal saved -> calendar.
export const getInitialStep = (today?: ThoughtEntry): JournalSteps => {
  if (today?.journal) return JournalSteps.Calendar;
  if (today?.gratitude) return JournalSteps.Journal;
  return JournalSteps.Start;
};

function ThoughtsFlow() {
  const { entries, isLoaded, saveGratitude, saveJournal } = useThoughts();
  const [ step, setStep ] = useState<JournalSteps | null>(null);

  const opacity = useRef(new Animated.Value(1)).current;
  const translateX = useRef(new Animated.Value(0)).current;
  const isTransitioning = useRef(false);

  // Pick the starting step once, after the stored entries have loaded.
  useEffect(() => {
    if (isLoaded && step === null) setStep(getInitialStep(entries[getDate()]));
  }, [isLoaded, step, entries]);

  // Fade/slide the current step out, swap it, then fade/slide the next one in.
  const goTo = useCallback((next: JournalSteps) => {
    if (isTransitioning.current) return;
    isTransitioning.current = true;
    Keyboard.dismiss();

    Animated.parallel([
      Animated.timing(opacity, { toValue: 0, duration: TRANSITION_MS, useNativeDriver: true }),
      Animated.timing(translateX, { toValue: -SLIDE_DISTANCE, duration: TRANSITION_MS, useNativeDriver: true }),
    ]).start(() => {
      setStep(next);
      translateX.setValue(SLIDE_DISTANCE);
      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: TRANSITION_MS, useNativeDriver: true }),
        Animated.timing(translateX, { toValue: 0, duration: TRANSITION_MS, useNativeDriver: true }),
      ]).start(() => {
        isTransitioning.current = false;
      });
    });
  }, [opacity, translateX]);

  const handleSubmitGratitudeForm = (data: GratitudeFormData) => {
    saveGratitude(data);
    goTo(JournalSteps.Journal);
  };

  const handleSubmitJournalForm = (data: JournalFormData) => {
    saveJournal(data.journal);
    goTo(JournalSteps.Calendar);
  };

  const renderStep = () => {
    switch (step) {
      case JournalSteps.Start:
        return (
          <View style={styles.step}>
            <DailyQuote />
            <PressableText text="Continue" onPress={() => goTo(JournalSteps.Gratitude)} />
          </View>
        );
      case JournalSteps.Gratitude:
        return <GratitudeForm onSubmit={handleSubmitGratitudeForm} />;
      case JournalSteps.Journal:
        return <JournalForm onSubmit={handleSubmitJournalForm} />;
      case JournalSteps.Calendar:
        return <ThoughtsCalendar entries={entries} />;
      default:
        return null;
    }
  };

  return (
    <GradientBackground>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <Animated.View style={{ opacity, transform: [{ translateX }] }}>
            {renderStep()}
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </GradientBackground>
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
});
