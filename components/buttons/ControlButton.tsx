
import React from "react";
import { AntDesign } from '@expo/vector-icons';

import IconButton from "./IconButton";
import { useAppTheme } from "@/context/ThemeContext";

type NextButtonProps = {
  onPress: () => void,
  disabled?: boolean,
};

export default function NextButton({ onPress, disabled = false }: NextButtonProps) {
  const { colors } = useAppTheme();

  return (
    <IconButton
      accessibilityLabel="Next"
      disabled={disabled}
      onPress={onPress}
      icon={
        <AntDesign
          name="arrow-right"
          size={36}
          color={disabled ? colors.secondary : colors.text}
        />
      }
    />
  );
}
