import React from "react";
import { View, StyleSheet, TextInput } from "react-native";
import { useForm, Controller } from "react-hook-form";

import { SansProBoldText } from "../../styled/SansProText";
import PressableText from "../../styled/PressableText";
import useThemeColors from "../../../hooks/useThemeColors";

import { JournalFormData } from "../../../types/data";

type JournalFormProps = {
  onSubmit: (form: JournalFormData) => void,
};

export default function JournalForm({ onSubmit }: JournalFormProps) {
  const colors = useThemeColors();
  const { control, handleSubmit } = useForm();

  return (
    <View style={styles.container}>
      <SansProBoldText>
        Journal:
      </SansProBoldText>
      <View style={styles.inputContainer}>
        <Controller
          render={({ field: {onChange, value}}) => (
            <TextInput
              style={[styles.textInput, { borderColor: colors.inputBorder, color: colors.text }]}
              placeholderTextColor={colors.placeholder}
              onChangeText={onChange}
              value={value}
            />
          )}
          control={control}
          rules={{
            required: true,
          }}
          name="journal"
        />
        <PressableText
          text="Submit"
          onPress={handleSubmit((data) => {
            onSubmit(data as JournalFormData);
          })}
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
    flex: 0.5,
  },
  textInput: {
    height: 40,
    width: 300,
    padding: 10,
    marginTop: 10,
    marginBottom: 10,
    borderWidth: 2,
    borderRadius: 5,
  }
});
