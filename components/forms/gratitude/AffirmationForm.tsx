import { View, StyleSheet, TextInput } from "react-native";

import { SansProItalicText } from "@/components/styled/SansProText";
import { TEXT_COLOR, PLACEHOLDER_COLOR, INPUT_BORDER_COLOR } from "@/constants/styles";
import { PROMPT_FONT_SIZE } from "./ListForm";

// Controlled: the Gratitude screen owns the value and saves it when the user
// swipes up. It is the last step, so swiping down saves nothing; the screen
// saves it as it changes instead.
type AffirmationFormProps = {
  value: string,
  onChange: (value: string) => void,
};

export default function AffirmationForm({ value, onChange }: AffirmationFormProps) {
  return (
    <View style={styles.container}>
      <SansProItalicText style={styles.prompt}>Daily Affirmation</SansProItalicText>
      <View style={styles.inputContainer}>
        <TextInput
          style={[styles.textInput, { borderBottomColor: INPUT_BORDER_COLOR, color: TEXT_COLOR }]}
          placeholderTextColor={PLACEHOLDER_COLOR}
          placeholder="I am ..."
          onChangeText={onChange}
          value={value}
          inputMode="text"
          multiline
        />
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
