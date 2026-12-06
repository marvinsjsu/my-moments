import { useEffect, useRef, useState } from "react";
import { Vibration } from "react-native";
import { activateKeepAwakeAsync, deactivateKeepAwake } from "expo-keep-awake";

import { useCountdown } from "@/hooks/useCountdown";
import { addFocusItem } from "@/storage/focus";
import {
  FocusQueueItem,
  getBreakSeconds,
  normalizeActivity,
  PRESET_MINUTES,
} from "@/utils/focus";

const KEEP_AWAKE_TAG = "focus-session";
// How long the ring pulses after a focus timer ends before the break (or the
// "all done" view) takes over. Matches TimerRing's 3 pulses of 2 x 300ms.
const CELEBRATE_MS = 1800;
const FOCUS_END_VIBRATION = [1000, 1000, 1000, 1000, 1000];
const BREAK_END_VIBRATION = [0, 500];

// ready: waiting for the user to start the first queued item (the prompt
//   shown after each break, too).
// focus: a focus timer is running or paused.
// break: the short or long break between two items.
export type FocusPhase = "ready" | "focus" | "break";

export type FocusSession = {
  queue: FocusQueueItem[],
  phase: FocusPhase,
  // Seconds left, or -1 when no timer is running.
  countDown: number,
  isPaused: boolean,
  // True while the ring pulses after a focus timer has just ended.
  isCelebrating: boolean,
  // Focus timers finished this session.
  completedCount: number,
  selectedDuration: number,
  breakDuration: number,
  setSelectedDuration: (seconds: number) => void,
  addItem: (text: string) => boolean,
  removeItem: (id: string) => void,
  startFocus: () => void,
  togglePause: () => void,
  skipBreak: () => void,
};

let idCounter = 0;
const nextId = () => `${Date.now()}-${idCounter++}`;

// The Focus tab's Pomodoro session: a queue of items run one after another,
// each followed by a break while more items remain. Lives above the swipe
// flow, so the timer keeps going while the user is back on the queue step.
export function useFocusSession(): FocusSession {
  const [{ countDown, isStarted, isPaused }, { start, pause, reset }] = useCountdown();
  const [ queue, setQueue ] = useState<FocusQueueItem[]>([]);
  const [ storedPhase, setPhase ] = useState<FocusPhase>("ready");
  const [ completedCount, setCompletedCount ] = useState(0);
  const [ selectedDuration, setSelectedDuration ] = useState(PRESET_MINUTES[0] * 60);
  const [ breakDuration, setBreakDuration ] = useState(0);

  // The hook stops at -1 and stays "started" until restarted or reset.
  const isComplete = isStarted && countDown === -1;
  // A finished break is the prompt to start the next item.
  const phase: FocusPhase = storedPhase === "break" && isComplete ? "ready" : storedPhase;
  // The ring pulses between a focus timer's end and the break.
  const isCelebrating = phase === "focus" && isComplete;

  // Read inside the completion effect without re-running it.
  const latest = useRef({ queue, completedCount, selectedDuration });
  useEffect(() => {
    latest.current = { queue, completedCount, selectedDuration };
  });

  // Set once a focus timer's end has been handled, so it is logged only once.
  const handledRef = useRef(false);
  const celebrateTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (celebrateTimerRef.current) clearTimeout(celebrateTimerRef.current);
  }, []);

  useEffect(() => {
    if (!isComplete) return;

    if (storedPhase === "break") {
      Vibration.vibrate(BREAK_END_VIBRATION);
      return;
    }

    if (storedPhase !== "focus" || handledRef.current) return;
    handledRef.current = true;
    Vibration.vibrate(FOCUS_END_VIBRATION);

    const { queue: items, selectedDuration: duration } = latest.current;
    const finished = items[0];
    if (finished) {
      addFocusItem({ activity: finished.activity, duration }).catch((error) => {
        console.warn("Failed to save focus entry - ", error?.message);
      });
    }

    celebrateTimerRef.current = setTimeout(() => {
      celebrateTimerRef.current = null;
      const total = latest.current.completedCount + 1;
      const remaining = latest.current.queue.filter((item) => item.id !== finished?.id);
      setCompletedCount(total);
      setQueue(remaining);

      // A break only comes between items; after the last one, it's done.
      if (remaining.length > 0) {
        const seconds = getBreakSeconds(total);
        setBreakDuration(seconds);
        setPhase("break");
        start(seconds);
      } else {
        setPhase("ready");
        reset();
      }
    }, CELEBRATE_MS);
  }, [isComplete, storedPhase, start, reset]);

  // Keep the screen on only while a timer is actually running.
  const isRunning = isStarted && !isPaused && !isComplete;
  useEffect(() => {
    if (!isRunning) return;

    activateKeepAwakeAsync(KEEP_AWAKE_TAG).catch((error) => {
      console.warn("Failed to keep screen awake: ", error);
    });

    return () => {
      deactivateKeepAwake(KEEP_AWAKE_TAG);
    };
  }, [isRunning]);

  return {
    queue,
    phase,
    countDown,
    isPaused,
    isCelebrating,
    completedCount,
    selectedDuration,
    breakDuration,
    setSelectedDuration: (seconds) => {
      if (phase === "ready") setSelectedDuration(seconds);
    },
    addItem: (text) => {
      const activity = normalizeActivity(text);
      if (!activity) return false;
      setQueue((current) => [...current, { id: nextId(), activity }]);
      return true;
    },
    removeItem: (id) => {
      // The running item can't be removed mid-timer.
      if (phase === "focus" && queue[0]?.id === id) return;
      setQueue((current) => current.filter((item) => item.id !== id));
    },
    startFocus: () => {
      if (phase !== "ready" || queue.length === 0) return;
      if (celebrateTimerRef.current) return;
      handledRef.current = false;
      setPhase("focus");
      start(selectedDuration);
    },
    togglePause: () => {
      if (phase !== "focus" || isComplete) return;
      if (isPaused) start();
      else pause();
    },
    skipBreak: () => {
      if (phase !== "break") return;
      setPhase("ready");
      reset();
    },
  };
}
