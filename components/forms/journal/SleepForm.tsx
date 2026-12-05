import React from "react";
import { Platform, Pressable, StyleSheet, View } from "react-native";
import DateTimePicker, {
  DateTimePickerAndroid,
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";

import { SansProItalicText, SansProText } from "@/components/styled/SansProText";
import { INPUT_FONT_SIZE, INPUT_LINE_HEIGHT, PROMPT_FONT_SIZE } from "@/components/forms/gratitude/ListForm";
import { INPUT_BORDER_COLOR, TEXT_COLOR } from "@/constants/styles";
import { SleepTimes } from "@/types/data";
import { clockTimeToDate, formatClockTime, formatClockTime12, formatWeekdayDate } from "@/utils/time";

type Field = keyof SleepTimes;

const FIELDS: { name: Field, label: string, defaultTime: string }[] = [
  { name: "bedtime", label: "Went to sleep last night", defaultTime: "22:30" },
  { name: "wakeTime", label: "Woke up this morning", defaultTime: "07:00" },
];

// Controlled: the Journal screen owns the times and saves them when the user
// swipes up to the journal entry.
type SleepFormProps = {
  values: SleepTimes,
  onChange: (values: SleepTimes) => void,
};

// Today's date over two time fields. A field stays unset ("Set time") until
// the user taps it; pickers start from a typical bedtime or wake time.
export default function SleepForm({ values, onChange }: SleepFormProps) {
  const setTime = (name: Field, date: Date) => onChange({ ...values, [name]: formatClockTime(date) });

  // Unset on iOS: sets the typical time, which shows the compact picker in
  // its place. On Android: opens the clock dialog and sets the time picked.
  const onPress = (name: Field, defaultTime: string) => {
    const value = clockTimeToDate(values[name] ?? defaultTime);
    if (Platform.OS !== "android") {
      setTime(name, value);
      return;
    }
    DateTimePickerAndroid.open({
      value,
      mode: "time",
      onChange: (event: DateTimePickerEvent, date?: Date) => {
        if (event.type === "set" && date) setTime(name, date);
      },
    });
  };

  return (
    <View style={styles.container}>
      <SansProItalicText style={styles.date}>{formatWeekdayDate(new Date())}</SansProItalicText>
      {FIELDS.map(({ name, label, defaultTime }) => {
        const time = values[name];
        return (
          <View key={name} style={styles.field}>
            <SansProText style={styles.label}>{label}</SansProText>
            {/* iOS's compact picker opens its wheel in a native popover, out of
                the way of the flow's swipe gesture. */}
            {Platform.OS === "ios" && time ? (
              <DateTimePicker
                value={clockTimeToDate(time)}
                mode="time"
                display="compact"
                themeVariant="dark"
                accentColor={TEXT_COLOR}
                accessibilityLabel={label}
                style={styles.picker}
                onChange={(_event: DateTimePickerEvent, date?: Date) => {
                  if (date) setTime(name, date);
                }}
              />
            ) : (
              <Pressable
                onPress={() => onPress(name, defaultTime)}
                style={[styles.timeButton, { borderBottomColor: INPUT_BORDER_COLOR }]}
                accessibilityRole="button"
                accessibilityLabel={`${label}: ${time ? formatClockTime12(time) : "not set"}`}
              >
                <SansProText style={[styles.time, !time && styles.unset]}>
                  {time ? formatClockTime12(time) : "Set time"}
                </SansProText>
              </Pressable>
            )}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    width: 320,
  },
  date: {
    fontSize: PROMPT_FONT_SIZE,
    textAlign: "center",
    marginBottom: 20,
  },
  field: {
    alignSelf: "stretch",
    alignItems: "center",
    marginTop: 20,
  },
  label: {
    fontSize: PROMPT_FONT_SIZE * 0.8,
    opacity: 0.8,
  },
  timeButton: {
    minWidth: 160,
    paddingVertical: 6,
    borderBottomWidth: 2,
    alignItems: "center",
  },
  time: {
    fontSize: INPUT_FONT_SIZE,
    lineHeight: INPUT_LINE_HEIGHT,
  },
  unset: {
    opacity: 0.6,
  },
  picker: {
    marginTop: 8,
  },
});
