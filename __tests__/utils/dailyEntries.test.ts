import { FlowSteps } from "@/constants";
import {
  GRATITUDE_STEPS,
  JOURNAL_STEPS,
  getAdjacentStep,
  getInitialGratitudeStep,
  getInitialJournalStep,
  hasContent,
  normalizeList,
  normalizeText,
} from "@/utils/dailyEntries";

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
  it("starts on the journal, or the calendar once the journal is saved", () => {
    expect(getInitialJournalStep(undefined)).toBe(FlowSteps.Journal);
    expect(getInitialJournalStep({ date, gratitude })).toBe(FlowSteps.Journal);
    expect(getInitialJournalStep({ date, journal: "x" })).toBe(FlowSteps.Calendar);
  });
});

describe("getAdjacentStep", () => {
  it("walks the Gratitude steps forward with swipe up", () => {
    expect(getAdjacentStep(GRATITUDE_STEPS, FlowSteps.Start, 1)).toBe(FlowSteps.Gratitude);
    expect(getAdjacentStep(GRATITUDE_STEPS, FlowSteps.Gratitude, 1)).toBe(FlowSteps.Great);
    expect(getAdjacentStep(GRATITUDE_STEPS, FlowSteps.Great, 1)).toBe(FlowSteps.Affirmation);
  });

  it("walks back with swipe down", () => {
    expect(getAdjacentStep(GRATITUDE_STEPS, FlowSteps.Affirmation, -1)).toBe(FlowSteps.Great);
    expect(getAdjacentStep(JOURNAL_STEPS, FlowSteps.Calendar, -1)).toBe(FlowSteps.Journal);
  });

  it("returns null past either end, or for a step not in the flow", () => {
    expect(getAdjacentStep(GRATITUDE_STEPS, FlowSteps.Start, -1)).toBeNull();
    expect(getAdjacentStep(GRATITUDE_STEPS, FlowSteps.Affirmation, 1)).toBeNull();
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

describe("hasContent", () => {
  it("is true when any step has been written", () => {
    expect(hasContent(undefined)).toBe(false);
    expect(hasContent({ date })).toBe(false);
    expect(hasContent({ date, great })).toBe(true);
    expect(hasContent({ date, affirmation: "I am" })).toBe(true);
    expect(hasContent({ date, journal: "x" })).toBe(true);
  });
});
