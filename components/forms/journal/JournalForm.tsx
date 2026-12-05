import React from "react";
import { StyleSheet, TextInput, useWindowDimensions } from "react-native";

import { INPUT_LINE_HEIGHT, PROMPT_FONT_SIZE } from "@/components/forms/gratitude/ListForm";
import { useAppTheme } from "@/context/ThemeContext";

const PLACEHOLDER =
  "Slept in a little and took the long way to work. The morning meeting ran over, " +
  "but lunch outside with Sam made up for it. Tonight I want to read before bed…";

// The input is at least this share of the screen tall, which keeps the swipe
// icon below it well clear of the text.
const MIN_HEIGHT_RATIO = 0.5;

// Controlled: the Journal screen owns the value and saves it when the user
// swipes up to the next step.
type JournalFormProps = {
  value: string,
  onChange: (value: string) => void,
};

// A borderless page with an example entry as its placeholder. Text is 1.5x the
// default size, with the Gratitude fields' line height.
export default function JournalForm({ value, onChange }: JournalFormProps) {
  const { colors } = useAppTheme();
  const { height } = useWindowDimensions();
  return (
    <TextInput
      style={[styles.textInput, { color: colors.text, minHeight: height * MIN_HEIGHT_RATIO }]}
      placeholder={PLACEHOLDER}
      placeholderTextColor={colors.placeholder}
      accessibilityLabel="Journal entry"
      onChangeText={onChange}
      value={value}
      multiline
    />
  );
}

const styles = StyleSheet.create({
  textInput: {
    width: 320,
    padding: 10,
    fontFamily: "sanspro",
    fontSize: PROMPT_FONT_SIZE,
    lineHeight: INPUT_LINE_HEIGHT,
    textAlignVertical: "top",
  },
});
