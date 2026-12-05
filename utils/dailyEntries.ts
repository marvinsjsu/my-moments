import { FlowSteps } from "@/constants";
import { DailyEntry, GratitudeFormData, TodayGreatFormData } from "@/types/data";

// The order each tab's steps are swiped through: up moves forward, down back.
export const GRATITUDE_STEPS: readonly FlowSteps[] = [
  FlowSteps.Start,
  FlowSteps.Gratitude,
  FlowSteps.Great,
  FlowSteps.Affirmation,
];

export const JOURNAL_STEPS: readonly FlowSteps[] = [
  FlowSteps.Journal,
  FlowSteps.Calendar,
];

export const EMPTY_GRATITUDE: GratitudeFormData = { gratitude1: "", gratitude2: "", gratitude3: "" };
export const EMPTY_TODAY_GREAT: TodayGreatFormData = { great1: "", great2: "", great3: "" };

// Gratitude resumes on the step after the last one saved today, and stays on
// the affirmation (the last step) once that is reached.
export const getInitialGratitudeStep = (today?: DailyEntry): FlowSteps => {
  if (today?.affirmation || today?.great) return FlowSteps.Affirmation;
  if (today?.gratitude) return FlowSteps.Great;
  return FlowSteps.Start;
};

// Journal opens on the calendar once today's journal is saved.
export const getInitialJournalStep = (today?: DailyEntry): FlowSteps =>
  today?.journal ? FlowSteps.Calendar : FlowSteps.Journal;

// The step one place away from `step` in `order`, or null past either end.
export const getAdjacentStep = <S>(order: readonly S[], step: S, direction: 1 | -1): S | null => {
  const index = order.indexOf(step);
  if (index === -1) return null;
  return order[index + direction] ?? null;
};

// Trims each answer of a list step; returns undefined when all are blank so an
// empty step doesn't count as an entry.
export const normalizeList = <T extends Record<string, string>>(data: T): T | undefined => {
  const trimmed = Object.fromEntries(
    Object.entries(data).map(([key, value]) => [key, value.trim()])
  ) as T;
  return Object.values(trimmed).some(Boolean) ? trimmed : undefined;
};

export const normalizeText = (text: string): string | undefined => text.trim() || undefined;

// Whether a day has anything written, for the calendar's dots.
export const hasContent = (entry?: DailyEntry): boolean =>
  !!entry && !!(entry.gratitude || entry.great || entry.affirmation || entry.journal);
