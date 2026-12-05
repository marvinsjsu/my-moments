import { View, StyleSheet, TextInput } from "react-native";

import { SansProItalicText } from "@/components/styled/SansProText";
import { useAppTheme } from "@/context/ThemeContext";
import { INPUT_FONT_SIZE, INPUT_LINE_HEIGHT, PROMPT_FONT_SIZE } from "./ListForm";

// Controlled: the Gratitude screen owns the value and saves it as it changes
// and when the user swipes up to the celebration.
type AffirmationFormProps = {
  value: string,
  onChange: (value: string) => void,
};

export default function AffirmationForm({ value, onChange }: AffirmationFormProps) {
  const { colors } = useAppTheme();

  return (
    <View style={styles.container}>
      <SansProItalicText style={styles.prompt}>Daily Affirmation</SansProItalicText>
      <View style={styles.inputContainer}>
        <TextInput
          style={[styles.textInput, { borderBottomColor: colors.inputBorder, color: colors.text }]}
          placeholderTextColor={colors.placeholder}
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
    fontSize: INPUT_FONT_SIZE,
    lineHeight: INPUT_LINE_HEIGHT,
  },
});
