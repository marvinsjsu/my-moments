import { useState, useEffect, useRef, useMemo } from "react";
import { AppState } from "react-native";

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

// How often the displayed value is recomputed from the clock. The value
// itself comes from timestamps, so this only affects how quickly the UI
// notices a new second, not how accurate the timer is.
const TICK_MS = 250;

/**
 * Counts down in whole seconds: starting at N it shows N for the first
 * second, N-1 for the next, ... then 0 for one second, then -1 (finished).
 * Callers rely on seeing 0 before -1.
 *
 * The value is derived from an end timestamp (not by counting interval
 * ticks), so it stays correct when iOS suspends JS timers in the background
 * and does not drift.
 *
 * start(count) starts or restarts from `count`; start() resumes after pause().
 */
export function useCountdown(initialCountValue: number = -1): CountDownReturn {
  const [ countDown, setCountDown ] = useState<number>(-1);
  const [ isStarted, setIsStarted ] = useState<boolean>(false);
  const [ isPaused, setIsPaused ] = useState<boolean>(false);

  const intervalRef = useRef<number | null>(null);
  const endTimeRef = useRef<number>(0);
  const remainingMsRef = useRef<number>(0);
  const pausedRef = useRef<boolean>(false);
  const publishedRef = useRef<number>(-1);
  const initialCountRef = useRef<number>(initialCountValue);

  const actions = useMemo(() => {
    const stopTicker = () => {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };

    const computeCount = (now: number) => {
      const seconds = Math.ceil((endTimeRef.current - now) / 1000);
      return seconds < -1 ? -1 : seconds + 0; // "+ 0" turns -0 into 0
    };

    const publish = (value: number) => {
      // If we were away past the end (value jumps from > 0 straight to -1),
      // surface 0 first; the next tick then reports -1.
      if (value === -1 && publishedRef.current > 0) {
        value = 0;
      }

      if (value !== publishedRef.current) {
        publishedRef.current = value;
        setCountDown(value);
      }
    };

    const tick = () => {
      publish(computeCount(Date.now()));

      if (publishedRef.current === -1) {
        stopTicker();
      }
    };

    const startTicker = () => {
      stopTicker();
      intervalRef.current = window.setInterval(tick, TICK_MS);
    };

    const begin = (count: number) => {
      endTimeRef.current = Date.now() + count * 1000;
      pausedRef.current = false;
      publishedRef.current = count;
      setCountDown(count);
      setIsStarted(true);
      setIsPaused(false);
      startTicker();
    };

    return {
      stopTicker,
      tick,
      isTicking: () => intervalRef.current !== null,
      begin,
      start: (count?: number) => {
        if (count !== undefined) {
          // Restarts even when `count` equals the previous duration.
          if (count >= 0) begin(count);
        } else if (pausedRef.current) {
          endTimeRef.current = Date.now() + remainingMsRef.current;
          pausedRef.current = false;
          setIsPaused(false);
          startTicker();
        }
      },
      pause: () => {
        if (intervalRef.current === null) return;

        const now = Date.now();
        // Show the exact value at the moment of pausing, not the last tick's.
        publish(computeCount(now));
        remainingMsRef.current = endTimeRef.current - now;
        stopTicker();
        pausedRef.current = true;
        setIsPaused(true);
      },
      reset: (count?: number) => {
        stopTicker();
        pausedRef.current = false;
        setIsPaused(false);

        const value = count ?? initialCountRef.current;

        if (value < 0) {
          publishedRef.current = -1;
          setCountDown(-1);
          setIsStarted(false);
        } else {
          begin(value);
        }
      },
    };
  }, []);

  useEffect(() => {
    // A non-default initial value starts counting as soon as the hook mounts.
    if (initialCountRef.current >= 0) {
      actions.begin(initialCountRef.current);
    }

    // Timers don't run while backgrounded; catch up as soon as we return.
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active" && actions.isTicking()) {
        actions.tick();
      }
    });

    return () => {
      subscription.remove();
      actions.stopTicker();
    };
  }, [actions]);

  return [
    { countDown, isStarted, isPaused },
    { start: actions.start, pause: actions.pause, reset: actions.reset },
  ];
}
