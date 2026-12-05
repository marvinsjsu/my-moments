import React, { useState } from "react";

import GradientBackground from "@/components/styled/GradientBackground";
import JournalCalendar from "@/components/styled/JournalCalendar";
import SwipeFlow from "@/components/styled/SwipeFlow";
import JournalForm from "@/components/forms/journal/JournalForm";
import { useDailyEntries } from "@/context/DailyEntriesContext";
import { FlowSteps } from "@/constants";
import { DailyEntry } from "@/types/data";
import { JOURNAL_STEPS, getInitialJournalStep } from "@/utils/dailyEntries";
import { getDate } from "@/utils/time";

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
  const { entries, saveJournal } = useDailyEntries();
  // Today's journal as typed, prefilled from what is saved; persisted when the
  // user swipes up to the calendar.
  const [ journalDraft, setJournalDraft ] = useState(() => today?.journal ?? "");

  const onLeaveForward = (step: FlowSteps) => {
    if (step === FlowSteps.Journal) saveJournal(journalDraft);
  };

  const renderStep = (step: FlowSteps) => {
    switch (step) {
      case FlowSteps.Journal:
        return <JournalForm value={journalDraft} onChange={setJournalDraft} />;
      case FlowSteps.Calendar:
        return <JournalCalendar entries={entries} />;
      default:
        return null;
    }
  };

  return (
    <SwipeFlow
      steps={JOURNAL_STEPS}
      initialStep={getInitialJournalStep(today)}
      renderStep={renderStep}
      onLeaveForward={onLeaveForward}
    />
  );
}
