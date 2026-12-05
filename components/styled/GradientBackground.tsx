import React from "react";
import { StyleProp, StyleSheet, ViewStyle } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

import { useAppTheme } from "@/context/ThemeContext";

type GradientBackgroundProps = {
  children?: React.ReactNode,
  style?: StyleProp<ViewStyle>,
};

// The app-wide screen background. Screens render their content inside it
// instead of setting their own backgroundColor.
export default function GradientBackground({ children, style }: GradientBackgroundProps) {
  const { colors } = useAppTheme();

  return (
    <LinearGradient
      colors={colors.gradient}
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
