import { JournalSteps } from "@/constants";
import {
  getAdjacentStep,
  getInitialStep,
  normalizeGratitude,
  normalizeJournal,
} from "@/utils/thoughts";

describe("getInitialStep", () => {
  it("starts on the quote when nothing is saved", () => {
    expect(getInitialStep(undefined)).toBe(JournalSteps.Start);
    expect(getInitialStep({ date: "2026-12-05" })).toBe(JournalSteps.Start);
  });

  it("resumes on the journal once gratitude is saved", () => {
    const gratitude = { gratitude1: "a", gratitude2: "", gratitude3: "" };
    expect(getInitialStep({ date: "2026-12-05", gratitude })).toBe(JournalSteps.Journal);
  });

  it("opens the calendar once the journal is saved", () => {
    expect(getInitialStep({ date: "2026-12-05", journal: "x" })).toBe(JournalSteps.Calendar);
  });
});

describe("getAdjacentStep", () => {
  it("moves forward with swipe up", () => {
    expect(getAdjacentStep(JournalSteps.Start, 1)).toBe(JournalSteps.Gratitude);
    expect(getAdjacentStep(JournalSteps.Gratitude, 1)).toBe(JournalSteps.Journal);
    expect(getAdjacentStep(JournalSteps.Journal, 1)).toBe(JournalSteps.Calendar);
  });

  it("moves back with swipe down", () => {
    expect(getAdjacentStep(JournalSteps.Calendar, -1)).toBe(JournalSteps.Journal);
    expect(getAdjacentStep(JournalSteps.Journal, -1)).toBe(JournalSteps.Gratitude);
    expect(getAdjacentStep(JournalSteps.Gratitude, -1)).toBe(JournalSteps.Start);
  });

  it("returns null past either end", () => {
    expect(getAdjacentStep(JournalSteps.Start, -1)).toBeNull();
    expect(getAdjacentStep(JournalSteps.Calendar, 1)).toBeNull();
    expect(getAdjacentStep(JournalSteps.Save, 1)).toBeNull();
  });
});

describe("normalizeGratitude", () => {
  it("trims each answer", () => {
    expect(normalizeGratitude({ gratitude1: " a ", gratitude2: "b\n", gratitude3: "" }))
      .toEqual({ gratitude1: "a", gratitude2: "b", gratitude3: "" });
  });

  it("returns undefined when every answer is blank", () => {
    expect(normalizeGratitude({ gratitude1: "", gratitude2: "  ", gratitude3: "\n" })).toBeUndefined();
  });
});

describe("normalizeJournal", () => {
  it("trims, and treats blank text as no entry", () => {
    expect(normalizeJournal("  hello ")).toBe("hello");
    expect(normalizeJournal("   ")).toBeUndefined();
  });
});
