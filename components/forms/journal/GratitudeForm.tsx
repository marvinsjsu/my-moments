import { Text, View, StyleSheet, TextInput } from "react-native";
import { useForm, Controller } from "react-hook-form";

import { SansProBoldText } from "../../styled/SansProText";
import PressableText from "../../styled/PressableText";
import { TEXT_COLOR, PLACEHOLDER_COLOR, INPUT_BORDER_COLOR } from "../../../constants/styles";

import { GratitudeFormData } from "../../../types/data";

type GratitudeFormProps = {
  onSubmit: (form: GratitudeFormData) => void,
};

const FIELDS: { name: keyof GratitudeFormData, placeholder: string }[] = [
  { name: "gratitude1", placeholder: "1." },
  { name: "gratitude2", placeholder: "2." },
  { name: "gratitude3", placeholder: "3." },
];

export default function GratitudeForm({ onSubmit }: GratitudeFormProps) {
  const { control, handleSubmit } = useForm<GratitudeFormData>();

  return (
    <View style={styles.container}>
      <SansProBoldText>
        I am grateful for ...
      </SansProBoldText>
      <View style={styles.inputContainer}>
        {FIELDS.map(({ name, placeholder }) => (
          <Controller
            key={name}
            render={({ field: {onChange, value}}) => (
              <TextInput
                style={[styles.textInput, { borderBottomColor: INPUT_BORDER_COLOR, color: TEXT_COLOR }]}
                placeholderTextColor={PLACEHOLDER_COLOR}
                onChangeText={onChange}
                keyboardType="default"
                autoCapitalize="none"
                numberOfLines={5}
                inputMode="text"
                placeholder={placeholder}
                value={value}
                multiline
              />
            )}
            control={control}
            rules={{
              required: true,
            }}
            name={name}
          />
        ))}
        <PressableText
          text="Submit"
          onPress={handleSubmit(onSubmit)}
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
    paddingTop: 20,
    paddingBottom: 20,
  },
  textInput: {
    width: 320,
    padding: 10,
    marginTop: 10,
    marginBottom: 10,
        borderBottomWidth: 2,
    // borderWidth: 2,
    // borderRadius: 5,
    // borderColor: "#7d7373",
  }
});
