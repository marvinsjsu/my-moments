import React, { useEffect, useRef, useState } from "react";
import { Animated, StyleSheet, View } from "react-native";
import Svg, { Circle } from "react-native-svg";

import { useAppTheme } from "@/context/ThemeContext";

const PULSE_COUNT = 3;
const PULSE_HALF_MS = 300;

type TimerRingProps = {
  // Fraction of the time remaining, from 1 (full ring) to 0 (empty).
  progress: number,
  size?: number,
  strokeWidth?: number,
  // While true the ring pulses; onPulseEnd fires once the pulse finishes.
  pulse?: boolean,
  onPulseEnd?: () => void,
  children?: React.ReactNode,
};

// A circular progress ring that drains clockwise from the top, with content
// (the digital time) centered inside it.
export default function TimerRing({
  progress,
  size = 280,
  strokeWidth = 12,
  pulse = false,
  onPulseEnd,
  children,
}: TimerRingProps) {
  const { colors } = useAppTheme();
  const [ scale ] = useState(() => new Animated.Value(1));
  // Read the latest callback when the pulse ends without restarting the pulse
  // each time the parent passes a new function.
  const onPulseEndRef = useRef(onPulseEnd);
  useEffect(() => {
    onPulseEndRef.current = onPulseEnd;
  }, [onPulseEnd]);

  useEffect(() => {
    if (!pulse) return;

    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(scale, { toValue: 1.08, duration: PULSE_HALF_MS, useNativeDriver: true }),
        Animated.timing(scale, { toValue: 1, duration: PULSE_HALF_MS, useNativeDriver: true }),
      ]),
      { iterations: PULSE_COUNT },
    );

    animation.start(({ finished }) => {
      // Not finished means it was stopped (e.g. the modal closed mid-pulse).
      if (finished) onPulseEndRef.current?.();
    });

    return () => {
      animation.stop();
      scale.setValue(1);
    };
  }, [pulse, scale]);

  const clamped = Math.min(1, Math.max(0, progress));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  return (
    <Animated.View style={[{ width: size, height: size }, { transform: [{ scale }] }]}>
      <Svg width={size} height={size}>
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke={colors.ringTrack}
          strokeWidth={strokeWidth}
          fill="none"
        />
        {clamped > 0 && (
          <Circle
            cx={center}
            cy={center}
            r={radius}
            stroke={colors.text}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={circumference * (1 - clamped)}
            fill="none"
            // Start at 12 o'clock instead of 3 o'clock.
            transform={`rotate(-90 ${center} ${center})`}
          />
        )}
      </Svg>
      <View style={styles.content}>
        {children}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  content: {
    ...StyleSheet.absoluteFill,
    justifyContent: "center",
    alignItems: "center",
  },
});
