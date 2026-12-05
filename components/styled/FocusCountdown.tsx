import React, { useState, useEffect} from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { FontAwesome5 } from "@expo/vector-icons";
import { activateKeepAwakeAsync, deactivateKeepAwake } from "expo-keep-awake";

import { useCountdown } from "../../hooks/useCountdown";
import useThemeColors from "../../hooks/useThemeColors";

import { countdownDisplay } from "../../utils/time";
import { addFocusItem } from "../../storage/focus";
import { PURPLE } from "../../constants/styles";

const DEFAULT_DURATION = 25 * 60;
const KEEP_AWAKE_TAG = "focus-countdown";

const DURATIONS: Record<string, number> = {
  5: 5 * 60,
  10: 10 * 60,
  15: 15 * 60,
  20: 20 * 60,
};

type FocusCountdownProp = {
  activity: string,
  onDone: () => any,
};

export default function FocusCountdown({ activity, onDone }: FocusCountdownProp) {
  const colors = useThemeColors();
  const [{ countDown, isStarted, isPaused }, { start, pause, reset }] = useCountdown(DEFAULT_DURATION);
  const [ selectedDuration, setSelectedDuration ] = useState<number>(DEFAULT_DURATION);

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
    if (isStarted && countDown === -1) {
      storeFocusItem();
      onDone();
      reset();
    }
  }, [activity, countDown, isStarted]);

  const displayOptionBtns = () => Object.entries(DURATIONS).map(([key, value]: [string, number]) => (
    <Pressable
      key={key}
      accessibilityRole="button"
      accessibilityLabel={`${key} minutes`}
      style={styles.optionButton}
      onPress={() => {
        setSelectedDuration(value);
        start(value);
      }}
    >
      <Text style={styles.optionText}>{key}</Text>
    </Pressable>
  ));

  return (
    <View style={styles.container}>
      <View style={styles.column}>
        <View style={styles.center}>
          <Text style={styles.activity}>{activity}</Text>
          <Text style={[styles.countdown, { color: colors.text }]}>
            {countdownDisplay(countDown)}
          </Text>
          <View style={styles.playRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={isPaused ? "Resume" : "Pause"}
              style={styles.playButton}
              onPress={() => isPaused ? start() : pause()}
            >
              <FontAwesome5
                name={isPaused ? "play" : "pause"}
                size={48}
                color="white"
                style={{ marginLeft: isPaused ? 12 : 4 }}
              />
            </Pressable>
          </View>
        </View>
        <View style={styles.options}>
          {displayOptionBtns()}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    flex: 1,
  },
  column: {
    flex: 1,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    gap: 80,
  },
  center: {
    alignItems: "center",
    justifyContent: "center",
  },
  activity: {
    color: PURPLE[800],
    fontSize: 30,
    textAlign: "left",
    marginBottom: 40,
  },
  countdown: {
    fontSize: 100,
    fontWeight: "bold",
    marginBottom: 80,
  },
  playRow: {
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  playButton: {
    height: 100,
    width: 100,
    borderRadius: 50,
    backgroundColor: PURPLE[800],
    justifyContent: "center",
    alignItems: "center",
  },
  options: {
    flexDirection: "row",
    gap: 20,
  },
  optionButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: PURPLE[500],
    justifyContent: "center",
    alignItems: "center",
  },
  optionText: {
    color: "white",
    fontSize: 20,
    fontWeight: "bold",
  },
});
