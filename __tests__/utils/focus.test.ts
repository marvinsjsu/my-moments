import {
  getBreakSeconds,
  LONG_BREAK_MINUTES,
  normalizeActivity,
  SHORT_BREAK_MINUTES,
} from "@/utils/focus";

describe("getBreakSeconds", () => {
  it("gives a short break after the first and second timers", () => {
    expect(getBreakSeconds(1)).toBe(SHORT_BREAK_MINUTES * 60);
    expect(getBreakSeconds(2)).toBe(SHORT_BREAK_MINUTES * 60);
  });

  it("gives a long break after every third timer, then starts over", () => {
    expect(getBreakSeconds(3)).toBe(LONG_BREAK_MINUTES * 60);
    expect(getBreakSeconds(4)).toBe(SHORT_BREAK_MINUTES * 60);
    expect(getBreakSeconds(5)).toBe(SHORT_BREAK_MINUTES * 60);
    expect(getBreakSeconds(6)).toBe(LONG_BREAK_MINUTES * 60);
  });

  it("is 5 and 30 minutes", () => {
    expect(getBreakSeconds(1)).toBe(300);
    expect(getBreakSeconds(3)).toBe(1800);
  });

  it("treats zero finished timers as a short break", () => {
    expect(getBreakSeconds(0)).toBe(SHORT_BREAK_MINUTES * 60);
  });
});

describe("normalizeActivity", () => {
  it("trims the text", () => {
    expect(normalizeActivity("  write tests \n")).toBe("write tests");
  });

  it("rejects empty or whitespace-only text", () => {
    expect(normalizeActivity("")).toBeNull();
    expect(normalizeActivity("   ")).toBeNull();
  });
});
