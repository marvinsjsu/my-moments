import React from "react";
import { Pressable, StyleSheet } from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";

import { PRIMARY_YELLOW } from "@/constants/styles";

type ResetButtonProps = {
  onPress: () => void,
  disabled?: boolean,
};

// Round "play again" button; dimmed while the game is still in progress.
export default function ResetButton({ onPress, disabled = false }: ResetButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Play again"
      disabled={disabled}
      onPress={onPress}
      style={[styles.button, disabled && styles.disabled]}
    >
      <MaterialIcons name="refresh" size={30} color={PRIMARY_YELLOW} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 72,
    height: 72,
    borderWidth: 4,
    borderColor: PRIMARY_YELLOW,
    borderRadius: 36,
    justifyContent: "center",
    alignItems: "center",
  },
  disabled: {
    opacity: 0.25,
  },
});
