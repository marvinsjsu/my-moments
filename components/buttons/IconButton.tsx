import React from "react";
import { Pressable, StyleProp, StyleSheet, ViewStyle } from "react-native";

import { PURPLE } from "../../constants/styles";

type IconButtonProps = {
  icon: React.ReactNode,
  onPress: () => void,
  accessibilityLabel: string,
  disabled?: boolean,
  style?: StyleProp<ViewStyle>,
};

// Round pressable that wraps an icon; shows a faint purple tint while pressed.
export default function IconButton({
  icon,
  onPress,
  accessibilityLabel,
  disabled = false,
  style,
}: IconButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        pressed && styles.pressed,
        style,
      ]}
    >
      {icon}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    padding: 8,
    borderRadius: 999,
    justifyContent: "center",
    alignItems: "center",
  },
  pressed: {
    backgroundColor: PURPLE.pressed,
  },
});
