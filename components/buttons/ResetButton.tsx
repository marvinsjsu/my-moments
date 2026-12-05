import React from "react";
import { Pressable, StyleSheet } from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";

import { ThemeColors } from "@/constants/styles";
import { useAppTheme, useThemedStyles } from "@/context/ThemeContext";

type ResetButtonProps = {
  onPress: () => void,
  disabled?: boolean,
};

// Round "play again" button; dimmed while the game is still in progress.
export default function ResetButton({ onPress, disabled = false }: ResetButtonProps) {
  const styles = useThemedStyles(makeStyles);
  const { colors } = useAppTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Play again"
      disabled={disabled}
      onPress={onPress}
      style={[styles.button, disabled && styles.disabled]}
    >
      <MaterialIcons name="refresh" size={30} color={colors.text} />
    </Pressable>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  button: {
    width: 72,
    height: 72,
    borderWidth: 4,
    borderColor: colors.text,
    borderRadius: 36,
    justifyContent: "center",
    alignItems: "center",
  },
  disabled: {
    opacity: 0.25,
  },
});
