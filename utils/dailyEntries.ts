import { FlowSteps } from "@/constants";
import { JOURNAL_PLACEHOLDERS } from "@/constants/journalPrompts";
import { DailyEntries, DailyEntry, GratitudeFormData, SleepTimes, TodayGreatFormData } from "@/types/data";
import { formatLongDate } from "@/utils/time";

// The order each tab's steps are swiped through: up moves forward, down back.
export const GRATITUDE_STEPS: readonly FlowSteps[] = [
  FlowSteps.Start,
  FlowSteps.Gratitude,
  FlowSteps.Great,
  FlowSteps.Affirmation,
  FlowSteps.Done,
];

export const JOURNAL_STEPS: readonly FlowSteps[] = [
  FlowSteps.Sleep,
  FlowSteps.Journal,
  FlowSteps.Calendar,
];

export const EMPTY_GRATITUDE: GratitudeFormData = { gratitude1: "", gratitude2: "", gratitude3: "" };
export const EMPTY_TODAY_GREAT: TodayGreatFormData = { great1: "", great2: "", great3: "" };

// Gratitude resumes on the step after the last one saved today, and stays on
// the affirmation once that is reached: the Done step's celebration only plays
// on a swipe.
export const getInitialGratitudeStep = (today?: DailyEntry): FlowSteps => {
  if (today?.affirmation || today?.great) return FlowSteps.Affirmation;
  if (today?.gratitude) return FlowSteps.Great;
  return FlowSteps.Start;
};

// Journal resumes after the last step saved today: the calendar once the
// journal is saved, the journal once the sleep times are, else the sleep step.
export const getInitialJournalStep = (today?: DailyEntry): FlowSteps => {
  if (today?.journal) return FlowSteps.Calendar;
  if (today?.sleep) return FlowSteps.Journal;
  return FlowSteps.Sleep;
};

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

// Drops unset times; returns undefined when neither is set.
export const normalizeSleep = ({ bedtime, wakeTime }: SleepTimes): SleepTimes | undefined => {
  if (!bedtime && !wakeTime) return undefined;
  return { ...(bedtime && { bedtime }), ...(wakeTime && { wakeTime }) };
};

// One gratitude answer or affirmation from an earlier day, shown on the Done step.
export type PastMemory = {
  date: string,
  kind: "gratitude" | "affirmation",
  text: string,
};

// Every non-blank gratitude answer and affirmation saved before `today` (a day
// key), oldest day first. Empty on the user's first day.
export const getPastMemories = (entries: DailyEntries, today: string): PastMemory[] =>
  Object.keys(entries)
    .filter((date) => date < today)
    .sort()
    .flatMap((date) => {
      const { gratitude, affirmation } = entries[date];
      const memories: PastMemory[] = Object.values(gratitude ?? {})
        .map((text) => text.trim())
        .filter(Boolean)
        .map((text) => ({ date, kind: "gratitude", text }));
      const affirmationText = affirmation?.trim();
      if (affirmationText) memories.push({ date, kind: "affirmation", text: affirmationText });
      return memories;
    });

// `random` is injectable for tests; it returns a number in [0, 1).
export const pickRandom = <T>(items: readonly T[], random: () => number = Math.random): T | undefined =>
  items.length ? items[Math.floor(random() * items.length)] : undefined;

// "On December 3, 2026, I was grateful for …" or "On December 3, 2026, I am …".
export const formatPastMemory = ({ date, kind, text }: PastMemory): string => {
  const when = `On ${formatLongDate(date)}`;
  return kind === "gratitude" ? `${when}, I was grateful for ${text}` : `${when}, ${text}`;
};

// What Gratitude's Done step shows. With no earlier memories it is the user's
// first day: confetti the first time ever, then the meme on later swipes.
export type CelebrationKind = "confetti" | "meme" | "memory";

export const getCelebrationKind = (hasPastMemories: boolean, seenConfetti: boolean): CelebrationKind => {
  if (hasPastMemories) return "memory";
  return seenConfetti ? "meme" : "confetti";
};

// Whether a day has anything written, for the calendar's dots.
export const hasContent = (entry?: DailyEntry): boolean =>
  !!entry && !!(entry.gratitude || entry.great || entry.affirmation || entry.journal || entry.sleep);

// The Journal input's placeholder for a day ("YYYY-MM-DD"). The prompts rotate
// one per calendar day, so it stays the same all day and changes at midnight.
export const getJournalPlaceholder = (
  dateKey: string,
  prompts: readonly string[] = JOURNAL_PLACEHOLDERS,
): string => {
  const [ year, month, day ] = dateKey.split("-").map(Number);
  const dayNumber = Math.floor(Date.UTC(year, month - 1, day) / 86_400_000);
  return prompts[((dayNumber % prompts.length) + prompts.length) % prompts.length];
};
