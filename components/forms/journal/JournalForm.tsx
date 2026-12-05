import React from "react";
import { View, StyleSheet, TextInput } from "react-native";

import { SansProBoldText } from "../../styled/SansProText";
import { TEXT_COLOR, PLACEHOLDER_COLOR, INPUT_BORDER_COLOR } from "../../../constants/styles";

// Controlled: the Thoughts screen owns the value and saves it when the user
// swipes up to the next step.
type JournalFormProps = {
  value: string,
  onChange: (value: string) => void,
};

export default function JournalForm({ value, onChange }: JournalFormProps) {
  return (
    <View style={styles.container}>
      <SansProBoldText>
        Journal:
      </SansProBoldText>
      <View style={styles.inputContainer}>
        <TextInput
          style={[styles.textInput, { borderColor: INPUT_BORDER_COLOR, color: TEXT_COLOR }]}
          placeholderTextColor={PLACEHOLDER_COLOR}
          onChangeText={onChange}
          value={value}
          multiline
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputContainer: {
    paddingTop: 10,
  },
  textInput: {
    minHeight: 120,
    maxHeight: 240,
    width: 300,
    padding: 10,
    marginTop: 10,
    marginBottom: 10,
    borderWidth: 2,
    borderRadius: 5,
    textAlignVertical: "top",
  }
});
