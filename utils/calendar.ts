import { formatDateKey } from "./time";

// Weeks of a month as rows of 7 cells (Sunday first). `null` pads the days
// outside the month; the rest are YYYY-MM-DD day keys.
export const getMonthGrid = (year: number, month: number): (string | null)[][] => {
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (string | null)[] = Array(firstWeekday).fill(null);

  for (let day = 1; day <= daysInMonth; day++) {
    cells.push(formatDateKey(new Date(year, month, day)));
  }
  while (cells.length % 7 !== 0) cells.push(null);

  const weeks: (string | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
};
