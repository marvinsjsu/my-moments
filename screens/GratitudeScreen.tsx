import React, { useEffect, useRef, useState } from "react";
import { useLocalSearchParams } from "expo-router";

import Confetti from "@/components/styled/Confetti";
import DailyQuote from "@/components/styled/DailyQuote";
import GradientBackground from "@/components/styled/GradientBackground";
import GratitudeCelebration from "@/components/styled/GratitudeCelebration";
import SwipeFlow from "@/components/styled/SwipeFlow";
import AffirmationForm from "@/components/forms/gratitude/AffirmationForm";
import GratitudeForm from "@/components/forms/gratitude/GratitudeForm";
import TodayGreatForm from "@/components/forms/gratitude/TodayGreatForm";
import { useDailyEntries } from "@/context/DailyEntriesContext";
import { FLOW_RESET_PARAM, FlowSteps } from "@/constants";
import { getSeenFirstDayConfetti, setSeenFirstDayConfetti } from "@/storage/celebration";
import { DailyEntry, GratitudeFormData, TodayGreatFormData } from "@/types/data";
import {
  CelebrationKind,
  EMPTY_GRATITUDE,
  EMPTY_TODAY_GREAT,
  GRATITUDE_STEPS,
  formatPastMemory,
  getCelebrationKind,
  getInitialGratitudeStep,
  getPastMemories,
  pickRandom,
} from "@/utils/dailyEntries";
import { getDate } from "@/utils/time";

// Waits for the stored entries and the confetti flag, then mounts the flow so
// its initial step and drafts can be read from today's entry.
export default function GratitudeScreen() {
  const { entries, isLoaded } = useDailyEntries();
  const [ seenConfetti, setSeenConfetti ] = useState<boolean | null>(null);

  useEffect(() => {
    getSeenFirstDayConfetti().then(setSeenConfetti);
  }, []);

  return (
    <GradientBackground>
      {isLoaded && seenConfetti !== null && (
        <GratitudeFlow today={entries[getDate()]} initialSeenConfetti={seenConfetti} />
      )}
    </GradientBackground>
  );
}

type GratitudeFlowProps = {
  today?: DailyEntry,
  // Whether the first-day confetti has ever played, as stored.
  initialSeenConfetti: boolean,
};

function GratitudeFlow({ today, initialSeenConfetti }: GratitudeFlowProps) {
  const { entries, saveGratitude, saveTodayGreat, saveAffirmation } = useDailyEntries();
  // Changes on each horizontal swipe into this tab (see TabSwipe).
  const { [FLOW_RESET_PARAM]: flowReset } = useLocalSearchParams<{ [FLOW_RESET_PARAM]?: string }>();
  // Today's values as typed, prefilled from what is saved.
  const [ gratitudeDraft, setGratitudeDraft ] = useState<GratitudeFormData>(
    () => today?.gratitude ?? EMPTY_GRATITUDE
  );
  const [ greatDraft, setGreatDraft ] = useState<TodayGreatFormData>(
    () => today?.great ?? EMPTY_TODAY_GREAT
  );
  const [ affirmationDraft, setAffirmationDraft ] = useState(() => today?.affirmation ?? "");
  // Chosen on each swipe up past the affirmation; `id` remounts the confetti
  // so a new burst starts with each celebration.
  const [ celebration, setCelebration ] = useState<Celebration | null>(null);
  // The confetti plays once ever; later first-day swipes show the meme.
  const seenConfetti = useRef(initialSeenConfetti);

  // Each step saves when the user swipes up past it.
  const onLeaveForward = (step: FlowSteps) => {
    if (step === FlowSteps.Gratitude) saveGratitude(gratitudeDraft);
    if (step === FlowSteps.Great) saveTodayGreat(greatDraft);
    if (step === FlowSteps.Affirmation) {
      saveAffirmation(affirmationDraft);
      // Only earlier days count, so today's entry never makes it "not first".
      const memories = getPastMemories(entries, getDate());
      const memory = pickRandom(memories);
      const kind = getCelebrationKind(memories.length > 0, seenConfetti.current);
      if (kind === "confetti") {
        seenConfetti.current = true;
        setSeenFirstDayConfetti();
      }
      setCelebration((prev) => ({
        id: (prev?.id ?? 0) + 1,
        kind,
        memory: memory && formatPastMemory(memory),
      }));
    }
  };

  // The affirmation also saves as it is typed (the context batches the
  // writes), so it isn't lost if the user leaves without swiping.
  const onAffirmationChange = (text: string) => {
    setAffirmationDraft(text);
    saveAffirmation(text);
  };

  const renderStep = (step: FlowSteps) => {
    switch (step) {
      case FlowSteps.Start:
        return <DailyQuote />;
      case FlowSteps.Gratitude:
        return <GratitudeForm values={gratitudeDraft} onChange={setGratitudeDraft} />;
      case FlowSteps.Great:
        return <TodayGreatForm values={greatDraft} onChange={setGreatDraft} />;
      case FlowSteps.Affirmation:
        return <AffirmationForm value={affirmationDraft} onChange={onAffirmationChange} />;
      case FlowSteps.Done:
        return celebration && (
          <GratitudeCelebration kind={celebration.kind} memory={celebration.memory} />
        );
      default:
        return null;
    }
  };

  return (
    <>
      {/* A swipe in from another tab remounts the flow on its first step; the
          drafts above are kept. Otherwise it resumes after today's last save. */}
      <SwipeFlow
        key={flowReset ?? "resume"}
        steps={GRATITUDE_STEPS}
        initialStep={flowReset ? GRATITUDE_STEPS[0] : getInitialGratitudeStep(today)}
        renderStep={renderStep}
        onLeaveForward={onLeaveForward}
        showLastStepHint={false}
      />
      {/* Over the whole screen, outside the step's scroll view, so nothing clips it. */}
      {celebration?.kind === "confetti" && <Confetti key={celebration.id} />}
    </>
  );
}

type Celebration = {
  id: number,
  kind: CelebrationKind,
  memory?: string,
};
