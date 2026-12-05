
import React from "react";
import { AntDesign } from '@expo/vector-icons';

import IconButton from "./IconButton";
import { SECONDARY_YELLOW, TEXT_COLOR } from "../../constants/styles";

type NextButtonProps = {
  onPress: () => void,
  disabled?: boolean,
};

export default function NextButton({ onPress, disabled = false }: NextButtonProps) {
  return (
    <IconButton
      accessibilityLabel="Next"
      disabled={disabled}
      onPress={onPress}
      icon={
        <AntDesign
          name="arrow-right"
          size={36}
          color={disabled ? SECONDARY_YELLOW : TEXT_COLOR}
        />
      }
    />
  );
}
