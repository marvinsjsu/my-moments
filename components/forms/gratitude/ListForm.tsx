import { View, StyleSheet, TextInput } from "react-native";

import { SansProItalicText } from "@/components/styled/SansProText";
import { TEXT_COLOR, PLACEHOLDER_COLOR, INPUT_BORDER_COLOR } from "@/constants/styles";

// React Native's default font size; prompts are shown 1.5x larger.
const BASE_FONT_SIZE = 14;
export const PROMPT_FONT_SIZE = BASE_FONT_SIZE * 1.5;

// Controlled: the Gratitude screen owns the values and saves them when the
// user swipes up to the next step.
type ListFormProps<T extends Record<string, string>> = {
  prompt: string,
  // One underlined input per key, numbered in order.
  fields: readonly (keyof T & string)[],
  values: T,
  onChange: (values: T) => void,
};

// A prompt followed by numbered inputs, any of which may be left blank.
export default function ListForm<T extends Record<string, string>>({
  prompt,
  fields,
  values,
  onChange,
}: ListFormProps<T>) {
  return (
    <View style={styles.container}>
      <SansProItalicText style={styles.prompt}>{prompt}</SansProItalicText>
      <View style={styles.inputContainer}>
        {fields.map((name, index) => (
          <TextInput
            key={name}
            style={[styles.textInput, { borderBottomColor: INPUT_BORDER_COLOR, color: TEXT_COLOR }]}
            placeholderTextColor={PLACEHOLDER_COLOR}
            onChangeText={(text) => onChange({ ...values, [name]: text })}
            keyboardType="default"
            autoCapitalize="none"
            numberOfLines={5}
            inputMode="text"
            placeholder={`${index + 1}.`}
            value={values[name]}
            multiline
          />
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
  textInput: {
    width: 320,
    padding: 10,
    marginTop: 10,
    marginBottom: 10,
    borderBottomWidth: 2,
  },
});
