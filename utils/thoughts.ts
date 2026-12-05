import { JournalSteps } from "@/constants";
import { GratitudeFormData, ThoughtEntry } from "@/types/data";

// The order the Thoughts steps are swiped through: up moves forward, down back.
export const STEP_ORDER: readonly JournalSteps[] = [
  JournalSteps.Start,
  JournalSteps.Gratitude,
  JournalSteps.Journal,
  JournalSteps.Calendar,
];

export const EMPTY_GRATITUDE: GratitudeFormData = { gratitude1: "", gratitude2: "", gratitude3: "" };

// Resumes where today's entry left off: nothing saved -> quote, gratitude
// saved -> journal, journal saved -> calendar.
export const getInitialStep = (today?: ThoughtEntry): JournalSteps => {
  if (today?.journal) return JournalSteps.Calendar;
  if (today?.gratitude) return JournalSteps.Journal;
  return JournalSteps.Start;
};

// The step one place away from `step`, or null past either end of the flow.
export const getAdjacentStep = (step: JournalSteps, direction: 1 | -1): JournalSteps | null => {
  const index = STEP_ORDER.indexOf(step);
  if (index === -1) return null;
  return STEP_ORDER[index + direction] ?? null;
};

// Trims each answer; returns undefined when all three are blank so an empty
// step doesn't count as an entry.
export const normalizeGratitude = (data: GratitudeFormData): GratitudeFormData | undefined => {
  const trimmed: GratitudeFormData = {
    gratitude1: data.gratitude1.trim(),
    gratitude2: data.gratitude2.trim(),
    gratitude3: data.gratitude3.trim(),
  };
  return trimmed.gratitude1 || trimmed.gratitude2 || trimmed.gratitude3 ? trimmed : undefined;
};

export const normalizeJournal = (journal: string): string | undefined => journal.trim() || undefined;
