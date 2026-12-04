import { useState, useEffect, useRef } from "react";

type CountDownReturn = [
  {
    countDown: number,
    isStarted: boolean,
    isPaused: boolean,
  },
  {
    start: (count?: number) => void,
    pause: () => void,
    reset: (count?: number) => void,
  }
];

export function useCountdown(initialCountValue: number = -1): CountDownReturn {
  const [ initialCount, setInitialCount ] = useState<number>(initialCountValue);
  // Bumped on every start(count) so the countdown restarts even when the new
  // duration equals the previous one (state alone would not change).
  const [ runId, setRunId ] = useState<number>(0);
  const [ countDown, setCountDown ] = useState<number>(-1);
  const [ isStarted, setIsStarted ] = useState<boolean>(false);
  const [ isPaused, setIsPaused ] = useState<boolean>(false);

  const intervalRef = useRef<number | null>();

  const removeInterval = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  useEffect(() => {
    if (countDown === -1) return;

    if (intervalRef.current && countDown < 0) {
      removeInterval();
    } else {
      if (!intervalRef.current) {
        setIsStarted(true);
        intervalRef.current = window.setInterval(() => {
          setCountDown((count) => {
            return count - 1;
          });
        }, 1000);
      }
    }

    return () => removeInterval();
  }, [countDown, initialCount, isPaused]);

  useEffect(() => {
    if (intervalRef.current && isPaused) {
      removeInterval();
    }
  }, [isPaused]);

  useEffect(() => {
    setCountDown(initialCount);
  }, [initialCount, runId]);

  return [
    { countDown, isStarted, isPaused },
    { 
      start: (count) => {
        // No count means resume from the current value.
        if (count !== undefined) {
          setInitialCount(count);
          setRunId((id) => id + 1);
        }
        setIsPaused(false);
      },
      pause: () => {
        removeInterval();
        setIsPaused(true);
      },
      reset: (count) => {
        setIsStarted(false);
        setIsPaused(false);
        setInitialCount(count ?? initialCountValue);
      },
    }
  ];
}



