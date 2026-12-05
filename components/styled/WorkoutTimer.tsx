import React from "react";
import { View, StyleSheet } from "react-native";
import { FontAwesome } from "@expo/vector-icons";

import { secondsToMinutes, countdownDisplay } from "../../utils/time";

import { SansProBoldText } from "./SansProText";
import useThemeColors from "../../hooks/useThemeColors";

type WorkoutTimerProps = {
  name: string,
  count: number,
  isPaused: boolean,
  onPressStart: () => void,
  onPressPause: () => void,
};

export default function WorkoutTimer(props: WorkoutTimerProps) {
  const { name, count, isPaused, onPressStart, onPressPause } = props;

  const colors = useThemeColors();
  const [_timeStr, mins, secs] = secondsToMinutes(count);
  const minsDisplay = mins === 0 ? "00" : (mins < 10) ? `0${mins}` : mins;
  const secsDisplay = secs < 10 ? `0${secs}` : secs;
  const timeDisplay = `${minsDisplay}:${secsDisplay}`;

  return (
    <View style={styles.container}>
      <SansProBoldText style={styles.name}>
        {name}
      </SansProBoldText>
      <SansProBoldText style={styles.count}>
        {countdownDisplay(count)}
      </SansProBoldText>
      {isPaused
        ? (
          <FontAwesome
            onPress={onPressStart}
            name="play-circle-o"
            color={colors.icon}
            size={100}
          />
        )
        : (
          <FontAwesome
            onPress={onPressPause}
            name="pause-circle-o"
            color={colors.icon}
            size={100}
          />            
        ) 
      }
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 0.5,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 50,
    paddingBottom: 24,
    // borderWidth: 2,
    // borderColor: "#4a0303",
  },
  name: {
    fontSize: 36,
  },
  count: {
    fontSize: 120,
  },
  preCountdown: {
    fontSize: 56,
    textAlign: "center",
    marginBottom: 40,
  },
});
