import { View, StyleSheet, TextInput } from "react-native";

import { SansProBoldText } from "../../styled/SansProText";
import { TEXT_COLOR, PLACEHOLDER_COLOR, INPUT_BORDER_COLOR } from "../../../constants/styles";

import { GratitudeFormData } from "../../../types/data";

// Controlled: the Thoughts screen owns the values and saves them when the
// user swipes up to the next step.
type GratitudeFormProps = {
  values: GratitudeFormData,
  onChange: (values: GratitudeFormData) => void,
};

const FIELDS: { name: keyof GratitudeFormData, placeholder: string }[] = [
  { name: "gratitude1", placeholder: "1." },
  { name: "gratitude2", placeholder: "2." },
  { name: "gratitude3", placeholder: "3." },
];

export default function GratitudeForm({ values, onChange }: GratitudeFormProps) {
  return (
    <View style={styles.container}>
      <SansProBoldText>
        I am grateful for ...
      </SansProBoldText>
      <View style={styles.inputContainer}>
        {FIELDS.map(({ name, placeholder }) => (
          <TextInput
            key={name}
            style={[styles.textInput, { borderBottomColor: INPUT_BORDER_COLOR, color: TEXT_COLOR }]}
            placeholderTextColor={PLACEHOLDER_COLOR}
            onChangeText={(text) => onChange({ ...values, [name]: text })}
            keyboardType="default"
            autoCapitalize="none"
            numberOfLines={5}
            inputMode="text"
            placeholder={placeholder}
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
  }
});
