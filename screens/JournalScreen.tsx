import React, { useState } from "react";
import { useLocalSearchParams } from "expo-router";

import GradientBackground from "@/components/styled/GradientBackground";
import JournalCalendar from "@/components/styled/JournalCalendar";
import SwipeFlow from "@/components/styled/SwipeFlow";
import JournalForm from "@/components/forms/journal/JournalForm";
import SleepForm from "@/components/forms/journal/SleepForm";
import { useDailyEntries } from "@/context/DailyEntriesContext";
import { FLOW_RESET_PARAM, FlowSteps } from "@/constants";
import { DailyEntry, SleepTimes } from "@/types/data";
import { JOURNAL_STEPS, getInitialJournalStep } from "@/utils/dailyEntries";
import { getDate } from "@/utils/time";

// The calendar and the selected date stay fixed at the top; only the day's
// details below them scroll.
const PINNED_STEPS: readonly FlowSteps[] = [FlowSteps.Calendar];

// Waits for the stored entries, then mounts the flow so its initial step and
// draft can be read from today's entry.
export default function JournalScreen() {
  const { entries, isLoaded } = useDailyEntries();
  return (
    <GradientBackground>
      {isLoaded && <JournalFlow today={entries[getDate()]} />}
    </GradientBackground>
  );
}

function JournalFlow({ today }: { today?: DailyEntry }) {
  const { entries, saveJournal, saveSleep } = useDailyEntries();
  // Changes on each horizontal swipe into this tab (see TabSwipe).
  const { [FLOW_RESET_PARAM]: flowReset } = useLocalSearchParams<{ [FLOW_RESET_PARAM]?: string }>();
  // Today's values as entered, prefilled from what is saved; each step is
  // persisted when the user swipes up past it.
  const [ sleepDraft, setSleepDraft ] = useState<SleepTimes>(() => today?.sleep ?? {});
  const [ journalDraft, setJournalDraft ] = useState(() => today?.journal ?? "");

  const onLeaveForward = (step: FlowSteps) => {
    if (step === FlowSteps.Sleep) saveSleep(sleepDraft);
    if (step === FlowSteps.Journal) saveJournal(journalDraft);
  };

  const renderStep = (step: FlowSteps) => {
    switch (step) {
      case FlowSteps.Sleep:
        return <SleepForm values={sleepDraft} onChange={setSleepDraft} />;
      case FlowSteps.Journal:
        return <JournalForm value={journalDraft} onChange={setJournalDraft} />;
      case FlowSteps.Calendar:
        return <JournalCalendar entries={entries} />;
      default:
        return null;
    }
  };

  return (
    // A swipe in from another tab remounts the flow on its first step; the
    // drafts above are kept. Otherwise it resumes after today's last save.
    <SwipeFlow
      key={flowReset ?? "resume"}
      steps={JOURNAL_STEPS}
      initialStep={flowReset ? JOURNAL_STEPS[0] : getInitialJournalStep(today)}
      renderStep={renderStep}
      onLeaveForward={onLeaveForward}
      pinnedSteps={PINNED_STEPS}
      // The calendar (last step) has no swipe-down icon.
      showLastStepHint={false}
    />
  );
}
