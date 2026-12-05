import React, { useState, useEffect} from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { FontAwesome5 } from "@expo/vector-icons";
import { activateKeepAwakeAsync, deactivateKeepAwake } from "expo-keep-awake";

import TimerRing from "./TimerRing";
import FocusTask from "./FocusTask";
import { useCountdown } from "../../hooks/useCountdown";

import { countdownDisplay } from "../../utils/time";
import { addFocusItem } from "../../storage/focus";
import { ThemeColors } from "@/constants/styles";
import { useAppTheme, useThemedStyles } from "@/context/ThemeContext";

const KEEP_AWAKE_TAG = "focus-countdown";

// Duration presets in minutes, matching MyMoment. The first is the default.
const PRESET_MINUTES = [25, 20, 15];
const DEFAULT_DURATION = PRESET_MINUTES[0] * 60;

type FocusCountdownProp = {
  activity: string,
  // Called the moment the timer reaches zero.
  onComplete?: () => void,
  // Called after the completion pulse has finished.
  onDone: () => void,
};

export default function FocusCountdown({ activity, onComplete, onDone }: FocusCountdownProp) {
  const styles = useThemedStyles(makeStyles);
  const { colors } = useAppTheme();
  // No initial value: the timer waits for the play button instead of auto-starting.
  const [{ countDown, isStarted, isPaused }, { start, pause }] = useCountdown();
  const [ selectedDuration, setSelectedDuration ] = useState<number>(DEFAULT_DURATION);

  // The hook stops at -1 and stays "started" until restarted, so this holds
  // from the moment the timer reaches zero until the modal moves on.
  const isComplete = isStarted && countDown === -1;

  const storeFocusItem = async () => {
    await addFocusItem({
      activity,
      duration: selectedDuration,
    });
  };

  // Keep the screen on only while the timer is actually running. The cleanup
  // also releases it when paused, finished, or when the modal closes (unmount).
  useEffect(() => {
    if (!isStarted || isPaused) return;

    activateKeepAwakeAsync(KEEP_AWAKE_TAG).catch((error) => {
      console.warn("Failed to keep screen awake: ", error);
    });

    return () => {
      deactivateKeepAwake(KEEP_AWAKE_TAG);
    };
  }, [isStarted, isPaused]);

  useEffect(() => {
    if (isComplete) {
      storeFocusItem();
      onComplete?.();
    }
  }, [isComplete]);

  let progress = 1;
  let timeDisplay = countdownDisplay(selectedDuration);

  if (isComplete) {
    progress = 0;
    timeDisplay = countdownDisplay(0);
  } else if (isStarted) {
    progress = Math.max(0, countDown) / selectedDuration;
    timeDisplay = countdownDisplay(countDown);
  }

  const isRunning = isStarted && !isPaused;
  const presetsDisabled = isStarted;

  const onPlayPress = () => {
    if (!isStarted) {
      start(selectedDuration);
    } else if (isPaused) {
      start();
    } else {
      pause();
    }
  };

  const playLabel = !isStarted ? "Start" : isPaused ? "Resume" : "Pause";

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.activity}>{activity}</Text>
        <FocusTask />
      </View>
      <TimerRing progress={progress} pulse={isComplete} onPulseEnd={onDone}>
        <Text
          style={styles.countdown}
          accessibilityRole="timer"
          accessibilityLabel={`${timeDisplay} remaining`}
        >
          {timeDisplay}
        </Text>
      </TimerRing>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={playLabel}
        disabled={isComplete}
        style={({ pressed }) => [styles.playButton, pressed && styles.pressed]}
        onPress={onPlayPress}
      >
        <FontAwesome5
          name={isRunning ? "pause" : "play"}
          size={48}
          color={colors.text}
          // The play triangle looks off-center without a nudge to the right.
          style={{ marginLeft: isRunning ? 0 : 8 }}
        />
      </Pressable>
      <View style={styles.presets}>
        {PRESET_MINUTES.map((minutes) => {
          const duration = minutes * 60;
          const isSelected = duration === selectedDuration;

          return (
            <Pressable
              key={minutes}
              accessibilityRole="button"
              accessibilityLabel={`${minutes} minutes`}
              accessibilityState={{ selected: isSelected, disabled: presetsDisabled }}
              disabled={presetsDisabled}
              style={[
                styles.presetButton,
                isSelected && styles.presetButtonSelected,
                presetsDisabled && styles.disabled,
              ]}
              onPress={() => setSelectedDuration(duration)}
            >
              <Text style={[styles.presetText, isSelected && styles.presetTextSelected]}>
                {minutes}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    flex: 1,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    gap: 40,
  },
  header: {
    width: "100%",
    alignItems: "center",
    gap: 12,
  },
  activity: {
    color: colors.text,
    fontSize: 30,
    textAlign: "center",
  },
  countdown: {
    fontSize: 64,
    fontWeight: "bold",
    color: colors.text,
    fontVariant: ["tabular-nums"],
  },
  playButton: {
    height: 100,
    width: 100,
    borderRadius: 50,
    backgroundColor: colors.onText,
    justifyContent: "center",
    alignItems: "center",
  },
  pressed: {
    opacity: 0.7,
  },
  presets: {
    flexDirection: "row",
    gap: 20,
  },
  presetButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2,
    borderColor: colors.text,
    justifyContent: "center",
    alignItems: "center",
  },
  presetButtonSelected: {
    backgroundColor: colors.text,
  },
  disabled: {
    opacity: 0.4,
  },
  presetText: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "bold",
  },
  presetTextSelected: {
    color: colors.onText,
  },
});
