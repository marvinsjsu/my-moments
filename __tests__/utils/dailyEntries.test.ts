import { FlowSteps } from "@/constants";
import {
  GRATITUDE_STEPS,
  JOURNAL_STEPS,
  formatPastMemory,
  getAdjacentStep,
  getCelebrationKind,
  getInitialGratitudeStep,
  getInitialJournalStep,
  getJournalPlaceholder,
  getPastMemories,
  hasContent,
  normalizeList,
  normalizeSleep,
  normalizeText,
  pickRandom,
} from "@/utils/dailyEntries";
import { JOURNAL_PLACEHOLDERS } from "@/constants/journalPrompts";

describe("getJournalPlaceholder", () => {
  it("has at least seven prompts", () => {
    expect(JOURNAL_PLACEHOLDERS.length).toBeGreaterThanOrEqual(7);
  });

  it("is stable within a day and moves to the next prompt each day", () => {
    const prompts = ["a", "b", "c"];
    const day = getJournalPlaceholder("2026-12-05", prompts);
    expect(getJournalPlaceholder("2026-12-05", prompts)).toBe(day);
    const next = getJournalPlaceholder("2026-12-06", prompts);
    expect(prompts.indexOf(next)).toBe((prompts.indexOf(day) + 1) % prompts.length);
  });

  it("cycles through every prompt across consecutive days, across month and year ends", () => {
    const seen = new Set<string>();
    for (let d = 25; d <= 31; d++) seen.add(getJournalPlaceholder(`2026-12-${d}`, ["a", "b", "c", "d", "e", "f", "g"]));
    expect(seen.size).toBe(7);
    expect(getJournalPlaceholder("2027-01-01", ["a", "b"]))
      .not.toBe(getJournalPlaceholder("2026-12-31", ["a", "b"]));
  });
});

describe("getCelebrationKind", () => {
  it("plays confetti on the first day until it has been seen, then the meme", () => {
    expect(getCelebrationKind(false, false)).toBe("confetti");
    expect(getCelebrationKind(false, true)).toBe("meme");
  });

  it("shows a past memory whenever there is one, seen or not", () => {
    expect(getCelebrationKind(true, false)).toBe("memory");
    expect(getCelebrationKind(true, true)).toBe("memory");
  });
});

describe("getPastMemories", () => {
  const today = "2026-12-05";

  it("is empty on the first day, even when today has entries", () => {
    expect(getPastMemories({}, today)).toEqual([]);
    expect(getPastMemories({ [today]: { date: today, gratitude, affirmation: "I am" } }, today)).toEqual([]);
  });

  it("ignores days with only 'today great' or a journal, and blank answers", () => {
    const entries = {
      "2026-12-01": { date: "2026-12-01", great, journal: "x" },
      "2026-12-02": { date: "2026-12-02", affirmation: "  " },
    };
    expect(getPastMemories(entries, today)).toEqual([]);
  });

  it("lists earlier gratitude answers and affirmations, oldest day first", () => {
    const entries = {
      [today]: { date: today, affirmation: "today" },
      "2026-12-04": { date: "2026-12-04", affirmation: " I am calm " },
      "2026-12-03": {
        date: "2026-12-03",
        gratitude: { gratitude1: "tea", gratitude2: "", gratitude3: " friends " },
      },
    };
    expect(getPastMemories(entries, today)).toEqual([
      { date: "2026-12-03", kind: "gratitude", text: "tea" },
      { date: "2026-12-03", kind: "gratitude", text: "friends" },
      { date: "2026-12-04", kind: "affirmation", text: "I am calm" },
    ]);
  });
});

describe("pickRandom", () => {
  it("returns undefined for no items, else the item at random() * length", () => {
    expect(pickRandom([], () => 0)).toBeUndefined();
    expect(pickRandom(["a", "b", "c"], () => 0)).toBe("a");
    expect(pickRandom(["a", "b", "c"], () => 0.99)).toBe("c");
  });
});

describe("formatPastMemory", () => {
  it("phrases a gratitude answer and an affirmation", () => {
    expect(formatPastMemory({ date: "2026-12-03", kind: "gratitude", text: "tea" }))
      .toBe("On December 3, 2026, I was grateful for tea");
    expect(formatPastMemory({ date: "2026-01-14", kind: "affirmation", text: "I am calm" }))
      .toBe("On January 14, 2026, I am calm");
  });
});

const date = "2026-12-05";
const gratitude = { gratitude1: "a", gratitude2: "", gratitude3: "" };
const great = { great1: "b", great2: "", great3: "" };

describe("getInitialGratitudeStep", () => {
  it("starts on the quote when nothing is saved", () => {
    expect(getInitialGratitudeStep(undefined)).toBe(FlowSteps.Start);
    expect(getInitialGratitudeStep({ date })).toBe(FlowSteps.Start);
    expect(getInitialGratitudeStep({ date, journal: "x" })).toBe(FlowSteps.Start);
  });

  it("resumes on 'today great' once gratitude is saved", () => {
    expect(getInitialGratitudeStep({ date, gratitude })).toBe(FlowSteps.Great);
  });

  it("resumes on the affirmation once 'today great' or the affirmation is saved", () => {
    expect(getInitialGratitudeStep({ date, gratitude, great })).toBe(FlowSteps.Affirmation);
    expect(getInitialGratitudeStep({ date, affirmation: "I am" })).toBe(FlowSteps.Affirmation);
  });
});

describe("getInitialJournalStep", () => {
  it("starts on the sleep step, then resumes after the last step saved", () => {
    expect(getInitialJournalStep(undefined)).toBe(FlowSteps.Sleep);
    expect(getInitialJournalStep({ date, gratitude })).toBe(FlowSteps.Sleep);
    expect(getInitialJournalStep({ date, sleep: { bedtime: "23:00" } })).toBe(FlowSteps.Journal);
    expect(getInitialJournalStep({ date, journal: "x" })).toBe(FlowSteps.Calendar);
    expect(getInitialJournalStep({ date, sleep: { wakeTime: "07:00" }, journal: "x" }))
      .toBe(FlowSteps.Calendar);
  });
});

describe("getAdjacentStep", () => {
  it("walks the Gratitude steps forward with swipe up", () => {
    expect(getAdjacentStep(GRATITUDE_STEPS, FlowSteps.Start, 1)).toBe(FlowSteps.Gratitude);
    expect(getAdjacentStep(GRATITUDE_STEPS, FlowSteps.Gratitude, 1)).toBe(FlowSteps.Great);
    expect(getAdjacentStep(GRATITUDE_STEPS, FlowSteps.Great, 1)).toBe(FlowSteps.Affirmation);
    expect(getAdjacentStep(GRATITUDE_STEPS, FlowSteps.Affirmation, 1)).toBe(FlowSteps.Done);
  });

  it("walks the Journal steps: sleep, journal, calendar", () => {
    expect(getAdjacentStep(JOURNAL_STEPS, FlowSteps.Sleep, 1)).toBe(FlowSteps.Journal);
    expect(getAdjacentStep(JOURNAL_STEPS, FlowSteps.Journal, 1)).toBe(FlowSteps.Calendar);
    expect(getAdjacentStep(JOURNAL_STEPS, FlowSteps.Journal, -1)).toBe(FlowSteps.Sleep);
    expect(getAdjacentStep(JOURNAL_STEPS, FlowSteps.Sleep, -1)).toBeNull();
  });

  it("walks back with swipe down", () => {
    expect(getAdjacentStep(GRATITUDE_STEPS, FlowSteps.Done, -1)).toBe(FlowSteps.Affirmation);
    expect(getAdjacentStep(GRATITUDE_STEPS, FlowSteps.Affirmation, -1)).toBe(FlowSteps.Great);
    expect(getAdjacentStep(JOURNAL_STEPS, FlowSteps.Calendar, -1)).toBe(FlowSteps.Journal);
  });

  it("returns null past either end, or for a step not in the flow", () => {
    expect(getAdjacentStep(GRATITUDE_STEPS, FlowSteps.Start, -1)).toBeNull();
    expect(getAdjacentStep(GRATITUDE_STEPS, FlowSteps.Done, 1)).toBeNull();
    expect(getAdjacentStep(JOURNAL_STEPS, FlowSteps.Calendar, 1)).toBeNull();
    expect(getAdjacentStep(JOURNAL_STEPS, FlowSteps.Gratitude, 1)).toBeNull();
  });
});

describe("normalizeList", () => {
  it("trims each answer", () => {
    expect(normalizeList({ gratitude1: " a ", gratitude2: "b\n", gratitude3: "" }))
      .toEqual({ gratitude1: "a", gratitude2: "b", gratitude3: "" });
  });

  it("returns undefined when every answer is blank", () => {
    expect(normalizeList({ great1: "", great2: "  ", great3: "\n" })).toBeUndefined();
  });
});

describe("normalizeText", () => {
  it("trims, and treats blank text as no entry", () => {
    expect(normalizeText("  hello ")).toBe("hello");
    expect(normalizeText("   ")).toBeUndefined();
  });
});

describe("normalizeSleep", () => {
  it("keeps only the times that are set", () => {
    expect(normalizeSleep({ bedtime: "23:15", wakeTime: "06:45" }))
      .toEqual({ bedtime: "23:15", wakeTime: "06:45" });
    expect(normalizeSleep({ bedtime: "23:15", wakeTime: undefined })).toEqual({ bedtime: "23:15" });
  });

  it("returns undefined when neither time is set", () => {
    expect(normalizeSleep({})).toBeUndefined();
  });
});

describe("hasContent", () => {
  it("is true when any step has been written", () => {
    expect(hasContent(undefined)).toBe(false);
    expect(hasContent({ date })).toBe(false);
    expect(hasContent({ date, great })).toBe(true);
    expect(hasContent({ date, affirmation: "I am" })).toBe(true);
    expect(hasContent({ date, journal: "x" })).toBe(true);
    expect(hasContent({ date, sleep: { wakeTime: "07:00" } })).toBe(true);
  });
});
