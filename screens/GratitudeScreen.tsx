import React, { useState } from "react";

import DailyQuote from "@/components/styled/DailyQuote";
import GradientBackground from "@/components/styled/GradientBackground";
import SwipeFlow from "@/components/styled/SwipeFlow";
import AffirmationForm from "@/components/forms/gratitude/AffirmationForm";
import GratitudeForm from "@/components/forms/gratitude/GratitudeForm";
import TodayGreatForm from "@/components/forms/gratitude/TodayGreatForm";
import { useDailyEntries } from "@/context/DailyEntriesContext";
import { FlowSteps } from "@/constants";
import { DailyEntry, GratitudeFormData, TodayGreatFormData } from "@/types/data";
import {
  EMPTY_GRATITUDE,
  EMPTY_TODAY_GREAT,
  GRATITUDE_STEPS,
  getInitialGratitudeStep,
} from "@/utils/dailyEntries";
import { getDate } from "@/utils/time";

// Waits for the stored entries, then mounts the flow so its initial step and
// drafts can be read from today's entry.
export default function GratitudeScreen() {
  const { entries, isLoaded } = useDailyEntries();
  return (
    <GradientBackground>
      {isLoaded && <GratitudeFlow today={entries[getDate()]} />}
    </GradientBackground>
  );
}

function GratitudeFlow({ today }: { today?: DailyEntry }) {
  const { saveGratitude, saveTodayGreat, saveAffirmation } = useDailyEntries();
  // Today's values as typed, prefilled from what is saved.
  const [ gratitudeDraft, setGratitudeDraft ] = useState<GratitudeFormData>(
    () => today?.gratitude ?? EMPTY_GRATITUDE
  );
  const [ greatDraft, setGreatDraft ] = useState<TodayGreatFormData>(
    () => today?.great ?? EMPTY_TODAY_GREAT
  );
  const [ affirmationDraft, setAffirmationDraft ] = useState(() => today?.affirmation ?? "");

  // List steps save when the user swipes up past them.
  const onLeaveForward = (step: FlowSteps) => {
    if (step === FlowSteps.Gratitude) saveGratitude(gratitudeDraft);
    if (step === FlowSteps.Great) saveTodayGreat(greatDraft);
  };

  // The affirmation is the last step, so there is no swipe up past it: it
  // saves as it is typed (the context batches the writes).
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
      default:
        return null;
    }
  };

  return (
    <SwipeFlow
      steps={GRATITUDE_STEPS}
      initialStep={getInitialGratitudeStep(today)}
      renderStep={renderStep}
      onLeaveForward={onLeaveForward}
    />
  );
}
