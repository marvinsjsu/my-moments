import { getMonthGrid } from "@/utils/calendar";

describe("getMonthGrid", () => {
  it("pads to whole weeks and lists every day key", () => {
    // February 2026 starts on a Sunday and has 28 days: exactly 4 weeks.
    const weeks = getMonthGrid(2026, 1);
    expect(weeks).toHaveLength(4);
    expect(weeks[0][0]).toBe("2026-02-01");
    expect(weeks[3][6]).toBe("2026-02-28");
  });

  it("pads the start and end of a month with nulls", () => {
    // June 2026 starts on a Monday and has 30 days.
    const weeks = getMonthGrid(2026, 5);
    expect(weeks[0][0]).toBeNull();
    expect(weeks[0][1]).toBe("2026-06-01");
    const last = weeks[weeks.length - 1];
    expect(last.filter(Boolean).pop()).toBe("2026-06-30");
    expect(weeks.every((w) => w.length === 7)).toBe(true);
  });
});
