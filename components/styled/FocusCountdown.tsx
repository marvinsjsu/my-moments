import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { FontAwesome5 } from "@expo/vector-icons";

import TimerRing from "@/components/styled/TimerRing";
import FocusTask from "@/components/styled/FocusTask";
import SuccessImage from "@/components/styled/SuccessImage";
import { FocusSession } from "@/hooks/useFocusSession";
import { countdownDisplay } from "@/utils/time";
import { LONG_BREAK_MINUTES, PRESET_MINUTES } from "@/utils/focus";
import { ThemeColors } from "@/constants/styles";
import { useAppTheme, useThemedStyles } from "@/context/ThemeContext";

type FocusCountdownProps = {
  session: FocusSession,
};

// The Focus tab's second step: the Pomodoro timer for the first queued item,
// the break between items, and the "all done" view.
export default function FocusCountdown({ session }: FocusCountdownProps) {
  const styles = useThemedStyles(makeStyles);
  const { colors } = useAppTheme();
  const {
    queue,
    phase,
    countDown,
    isPaused,
    isCelebrating,
    completedCount,
    selectedDuration,
    breakDuration,
  } = session;
  const current = queue[0];

  if (phase === "break") {
    const isLong = breakDuration === LONG_BREAK_MINUTES * 60;
    return (
      <View style={styles.container}>
        <SuccessImage imageStyle={styles.gif} />
        <Text style={styles.heading}>{isLong ? "Long break" : "Break"}</Text>
        <Text
          style={styles.breakTime}
          accessibilityRole="timer"
          accessibilityLabel={`${countdownDisplay(Math.max(0, countDown))} of break remaining`}
        >
          {countdownDisplay(Math.max(0, countDown))}
        </Text>
        {current && <Text style={styles.upNext}>Up next: {current.activity}</Text>}
        <Pressable
          accessibilityRole="button"
          style={({ pressed }) => [styles.textButton, pressed && styles.pressed]}
          onPress={session.skipBreak}
        >
          <Text style={styles.textButtonLabel}>Skip break</Text>
        </Pressable>
      </View>
    );
  }

  if (!current && !isCelebrating) {
    return (
      <View style={styles.container}>
        {completedCount > 0 && <SuccessImage imageStyle={styles.gif} />}
        <Text style={styles.heading}>
          {completedCount > 0 ? "All done!" : "Nothing to focus on yet"}
        </Text>
        <Text style={styles.upNext}>Swipe down to add a focus item.</Text>
      </View>
    );
  }

  const isFocusing = phase === "focus";
  let progress = 1;
  let timeDisplay = countdownDisplay(selectedDuration);

  if (isCelebrating) {
    progress = 0;
    timeDisplay = countdownDisplay(0);
  } else if (isFocusing) {
    progress = Math.max(0, countDown) / selectedDuration;
    timeDisplay = countdownDisplay(Math.max(0, countDown));
  }

  const isRunning = isFocusing && !isPaused && !isCelebrating;
  const playLabel = !isFocusing
    ? `Start ${current?.activity ?? ""}`.trim()
    : isPaused ? "Resume" : "Pause";

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        {/* After a break, the next item is offered here until the user starts it. */}
        {!isFocusing && completedCount > 0 && <Text style={styles.upNext}>Up next</Text>}
        <Text style={styles.activity}>{current?.activity}</Text>
        <FocusTask />
      </View>
      <TimerRing progress={progress} pulse={isCelebrating}>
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
        disabled={isCelebrating}
        style={({ pressed }) => [styles.playButton, pressed && styles.pressed]}
        onPress={isFocusing ? session.togglePause : session.startFocus}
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
          // Presets lock while a timer runs; they apply to every item.
          const disabled = isFocusing;

          return (
            <Pressable
              key={minutes}
              accessibilityRole="button"
              accessibilityLabel={`${minutes} minutes`}
              accessibilityState={{ selected: isSelected, disabled }}
              disabled={disabled}
              style={[
                styles.presetButton,
                isSelected && styles.presetButtonSelected,
                disabled && styles.disabled,
              ]}
              onPress={() => session.setSelectedDuration(duration)}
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
    width: "100%",
    paddingHorizontal: 20,
    justifyContent: "center",
    alignItems: "center",
    gap: 32,
  },
  header: {
    width: "100%",
    alignItems: "center",
    gap: 12,
  },
  heading: {
    color: colors.text,
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
  },
  upNext: {
    color: colors.text,
    fontSize: 18,
    textAlign: "center",
  },
  activity: {
    color: colors.text,
    fontSize: 30,
    textAlign: "center",
  },
  gif: {
    height: 220,
    width: 320,
  },
  breakTime: {
    fontSize: 64,
    fontWeight: "bold",
    color: colors.text,
    fontVariant: ["tabular-nums"],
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
  textButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: colors.text,
  },
  textButtonLabel: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "bold",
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
