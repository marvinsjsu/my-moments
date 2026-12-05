import {
  clockTimeToDate,
  countdownDisplay,
  formatClockTime,
  formatClockTime12,
  formatDateKey,
  formatDayHeading,
  formatLongDate,
  formatWeekday,
  getDate,
  secondsToMinutes,
} from "@/utils/time";

describe("formatDayHeading", () => {
  it("prefixes the long date with its weekday", () => {
    expect(formatDayHeading("2026-12-05")).toBe("Saturday - December 5, 2026");
    expect(formatDayHeading("2027-01-01")).toBe("Friday - January 1, 2027");
  });
});

describe("formatLongDate", () => {
  it("spells out a day key", () => {
    expect(formatLongDate("2026-12-03")).toBe("December 3, 2026");
    expect(formatLongDate("2027-01-31")).toBe("January 31, 2027");
  });
});

describe("formatDateKey", () => {
  it("zero-pads month and day", () => {
    expect(formatDateKey(new Date(2026, 0, 5))).toBe("2026-01-05");
  });

  it("uses local date parts, so the day rolls over at local midnight", () => {
    expect(formatDateKey(new Date(2026, 11, 31, 23, 59, 59))).toBe("2026-12-31");
    expect(formatDateKey(new Date(2027, 0, 1, 0, 0, 0))).toBe("2027-01-01");
  });
});

describe("getDate", () => {
  afterEach(() => jest.useRealTimers());

  it("returns the key for the current day", () => {
    jest.useFakeTimers().setSystemTime(new Date(2026, 5, 9, 12, 0, 0));
    expect(getDate()).toBe("2026-06-09");
  });

  it("changes after midnight", () => {
    jest.useFakeTimers().setSystemTime(new Date(2026, 5, 9, 23, 59, 59));
    const before = getDate();
    jest.setSystemTime(new Date(2026, 5, 10, 0, 0, 1));
    expect(getDate()).not.toBe(before);
    expect(getDate()).toBe("2026-06-10");
  });
});

describe("secondsToMinutes", () => {
  it("formats minutes and seconds", () => {
    expect(secondsToMinutes(125)).toEqual(["2 mins and 5 secs", 2, 5]);
  });

  it("uses singular units", () => {
    expect(secondsToMinutes(61)).toEqual(["1 min and 1 sec", 1, 1]);
  });

  it("omits zero parts", () => {
    expect(secondsToMinutes(120)[0]).toBe("2 mins ");
    expect(secondsToMinutes(45)[0]).toBe(" 45 secs");
  });
});

describe("countdownDisplay", () => {
  it("shows mm:ss", () => {
    expect(countdownDisplay(1500)).toBe("25:00");
    expect(countdownDisplay(65)).toBe("01:05");
    expect(countdownDisplay(9)).toBe("00:09");
  });

  it("shows 00:00 when finished (-1) or zero", () => {
    expect(countdownDisplay(-1)).toBe("00:00");
    expect(countdownDisplay(0)).toBe("00:00");
  });
});

describe("formatWeekday", () => {
  it("shows the full weekday name", () => {
    expect(formatWeekday(new Date(2026, 11, 5))).toBe("Saturday");
    expect(formatWeekday(new Date(2027, 0, 31))).toBe("Sunday");
  });
});

describe("clock times", () => {
  it("stores a Date's local time as zero-padded HH:MM", () => {
    expect(formatClockTime(new Date(2026, 11, 5, 7, 5))).toBe("07:05");
    expect(formatClockTime(new Date(2026, 11, 5, 23, 30))).toBe("23:30");
  });

  it("round-trips through clockTimeToDate on the base day", () => {
    const base = new Date(2026, 11, 5, 15, 0, 42);
    const date = clockTimeToDate("22:30", base);
    expect(formatDateKey(date)).toBe("2026-12-05");
    expect(formatClockTime(date)).toBe("22:30");
    expect(date.getSeconds()).toBe(0);
  });

  it("shows 12-hour times", () => {
    expect(formatClockTime12("00:30")).toBe("12:30 AM");
    expect(formatClockTime12("07:05")).toBe("7:05 AM");
    expect(formatClockTime12("12:00")).toBe("12:00 PM");
    expect(formatClockTime12("22:45")).toBe("10:45 PM");
  });
});
