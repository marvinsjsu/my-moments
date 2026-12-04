
export function secondsToMinutes(sec: number): [string, number, number] {
  const minutes = Math.floor(sec / 60);
  const seconds = sec % 60;
  const formattedArr = [];
  const connector = "and";

  let minutesText = (minutes === 0)
    ? ''
    : (minutes > 1)
      ? `${minutes} mins`
      : `${minutes} min`;

  let secondsText = (seconds === 0)
    ? ''
    : (seconds > 1)
      ? `${seconds} secs`
      : `${seconds} sec`;

  formattedArr.push(minutesText);

  if (minutes > 0 && seconds > 0) {
    formattedArr.push(connector);
  }

  formattedArr.push(secondsText);

  return [formattedArr.join(" "), minutes, seconds];
}

const pad2 = (n: number) => (n < 10 ? `0${n}` : `${n}`);

// Stable YYYY-MM-DD from *local* date parts. Independent of device locale and
// (unlike toISOString) of UTC, so the day rolls over at local midnight.
export const formatDateKey = (date: Date) => {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
};

export const getDate = () => {
  return formatDateKey(new Date());
};

export const getInitialSleepTime = () => {
  const eightHours = (8 * 60 * 60 * 1000);
  return new Date(Date.now() - eightHours);
};

export const countdownDisplay = (count: number) => {
  const [_timeStr, mins, secs] = secondsToMinutes(count);
  const minsDisplay = mins === 0 ? "00" : (mins < 10) ? `0${mins}` : mins;
  const secsDisplay = secs < 10 ? `0${secs}` : secs;
  const timeDisplay = `${minsDisplay}:${secsDisplay}`;
  return count === -1 ? "00:00" : timeDisplay;
};
