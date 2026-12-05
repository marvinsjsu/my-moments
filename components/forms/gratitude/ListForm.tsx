import { View, StyleSheet, Text, TextInput } from "react-native";

import { SansProItalicText } from "@/components/styled/SansProText";
import { useAppTheme } from "@/context/ThemeContext";

// React Native's default font size; prompts are shown 1.5x larger.
const BASE_FONT_SIZE = 14;
export const PROMPT_FONT_SIZE = BASE_FONT_SIZE * 1.5;
// Typed answers are 1.75x the base size, with 1.5x line spacing.
export const INPUT_FONT_SIZE = BASE_FONT_SIZE * 1.75;
export const INPUT_LINE_HEIGHT = Math.round(INPUT_FONT_SIZE * 1.5);
// Room for the "1." label before the text.
const NUMBER_WIDTH = 32;

// Controlled: the Gratitude screen owns the values and saves them when the
// user swipes up to the next step.
type ListFormProps<T extends Record<string, string>> = {
  prompt: string,
  // One underlined input per key, numbered in order.
  fields: readonly (keyof T & string)[],
  values: T,
  onChange: (values: T) => void,
};

// A prompt followed by numbered inputs, any of which may be left blank. The
// numbers stay visible while typing, where a placeholder would have been.
export default function ListForm<T extends Record<string, string>>({
  prompt,
  fields,
  values,
  onChange,
}: ListFormProps<T>) {
  const { colors } = useAppTheme();

  return (
    <View style={styles.container}>
      <SansProItalicText style={styles.prompt}>{prompt}</SansProItalicText>
      <View style={styles.inputContainer}>
        {fields.map((name, index) => (
          <View key={name} style={[styles.field, { borderBottomColor: colors.inputBorder }]}>
            {/* Taps pass through to the input; VoiceOver reads the input's label instead. */}
            <Text
              style={[styles.number, { color: colors.placeholder }]}
              pointerEvents="none"
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
            >
              {`${index + 1}.`}
            </Text>
            <TextInput
              style={[styles.textInput, { color: colors.text }]}
              accessibilityLabel={`${prompt} ${index + 1}`}
              onChangeText={(text) => onChange({ ...values, [name]: text })}
              keyboardType="default"
              autoCapitalize="none"
              numberOfLines={5}
              inputMode="text"
              value={values[name]}
              multiline
            />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
  },
  prompt: {
    fontSize: PROMPT_FONT_SIZE,
    textAlign: "center",
  },
  inputContainer: {
    paddingTop: 20,
    paddingBottom: 20,
  },
  field: {
    width: 320,
    marginTop: 10,
    marginBottom: 10,
    borderBottomWidth: 2,
  },
  // Sits where the placeholder used to: inside the input's 10px padding, on
  // its first line.
  number: {
    position: "absolute",
    left: 10,
    top: 10,
    fontSize: INPUT_FONT_SIZE,
    lineHeight: INPUT_LINE_HEIGHT,
  },
  textInput: {
    padding: 10,
    paddingLeft: 10 + NUMBER_WIDTH,
    fontSize: INPUT_FONT_SIZE,
    lineHeight: INPUT_LINE_HEIGHT,
  },
});
