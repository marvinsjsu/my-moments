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
import {
  clockTimeToDate,
  formatClockTime,
  formatClockTime12,
  formatDateKey,
  formatLongDate,
  formatWeekday,
} from "@/utils/time";

type Field = keyof SleepTimes;

// Unset fields show `placeholder`; tapping one starts from the same time.
const FIELDS: { name: Field, label: string, placeholder: string, defaultTime: string }[] = [
  { name: "bedtime", label: "I went to sleep last night", placeholder: "9:30pm", defaultTime: "21:30" },
  { name: "wakeTime", label: "and woke up at", placeholder: "7am", defaultTime: "07:00" },
];

// Relative to the Gratitude prompt and input text.
const DATE_FONT_SIZE = PROMPT_FONT_SIZE * 1.75;
const LABEL_FONT_SIZE = PROMPT_FONT_SIZE * 0.8 * 1.75;
const TIME_FONT_SIZE = INPUT_FONT_SIZE * 1.5;
const TIME_LINE_HEIGHT = Math.round(INPUT_LINE_HEIGHT * 1.5 * 1.5);
// The compact iOS picker has no font size setting; scale it to match.
const PICKER_SCALE = 1.5;

// Controlled: the Journal screen owns the times and saves them when the user
// swipes up to the journal entry.
type SleepFormProps = {
  values: SleepTimes,
  onChange: (values: SleepTimes) => void,
};

// Today's date over two time fields. A field shows its placeholder until the
// user taps it; pickers start from a typical bedtime or wake time.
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

  const today = new Date();

  return (
    <View style={styles.container}>
      <View style={styles.dateBlock} accessible accessibilityRole="header">
        <SansProItalicText style={styles.weekday}>{formatWeekday(today)}</SansProItalicText>
        <SansProItalicText style={styles.date}>{formatLongDate(formatDateKey(today))}</SansProItalicText>
      </View>
      {FIELDS.map(({ name, label, placeholder, defaultTime }) => {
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
                  {time ? formatClockTime12(time) : placeholder}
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
    // Doubles the space above SwipeFlow's swipe icon (its 20 gap + 24 margin).
    marginBottom: 44,
  },
  dateBlock: {
    alignItems: "center",
    // With the first field's marginTop: 80, twice the original 40.
    marginBottom: 60,
  },
  weekday: {
    fontSize: DATE_FONT_SIZE,
    lineHeight: Math.round(DATE_FONT_SIZE * 1.25),
    textAlign: "center",
  },
  date: {
    fontSize: DATE_FONT_SIZE * 0.8,
    lineHeight: Math.round(DATE_FONT_SIZE * 0.8 * 1.25),
    textAlign: "center",
  },
  field: {
    alignSelf: "stretch",
    alignItems: "center",
    marginTop: 20,
  },
  label: {
    fontSize: LABEL_FONT_SIZE,
    lineHeight: Math.round(LABEL_FONT_SIZE * 1.25),
    opacity: 0.8,
    textAlign: "center",
  },
  timeButton: {
    minWidth: 120,
    paddingVertical: 6,
    borderBottomWidth: 2,
    alignItems: "center",
  },
  time: {
    fontSize: TIME_FONT_SIZE,
    lineHeight: TIME_LINE_HEIGHT,
    textAlign: "center",
  },
  unset: {
    opacity: 0.6,
  },
  picker: {
    // A transform doesn't change layout size, so make room for the scaled height.
    marginTop: 20,
    marginBottom: 12,
    transform: [{ scale: PICKER_SCALE }],
  },
});
