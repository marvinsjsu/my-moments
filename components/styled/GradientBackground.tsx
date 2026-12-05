import React from "react";
import { StyleProp, StyleSheet, ViewStyle } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

import { GRADIENT_COLORS } from "@/constants/styles";

type GradientBackgroundProps = {
  children?: React.ReactNode,
  style?: StyleProp<ViewStyle>,
};

// The app-wide screen background. Screens render their content inside it
// instead of setting their own backgroundColor.
export default function GradientBackground({ children, style }: GradientBackgroundProps) {
  return (
    <LinearGradient
      colors={GRADIENT_COLORS}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.gradient, style]}
    >
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
});
