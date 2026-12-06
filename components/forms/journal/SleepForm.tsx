import React, { useState } from "react";
import { Modal, Platform, Pressable, StyleSheet, View } from "react-native";
import DateTimePicker, {
  DateTimePickerAndroid,
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";

import { SansProItalicText, SansProText } from "@/components/styled/SansProText";
import { INPUT_FONT_SIZE, INPUT_LINE_HEIGHT, PROMPT_FONT_SIZE } from "@/components/forms/gratitude/ListForm";
import { ThemeColors } from "@/constants/styles";
import { useAppTheme, useThemedStyles } from "@/context/ThemeContext";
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
  { name: "bedtime", label: "went to sleep last night at", placeholder: "9:30pm", defaultTime: "21:30" },
  { name: "wakeTime", label: "and woke up at", placeholder: "7am", defaultTime: "07:00" },
];

// Relative to the Gratitude prompt and input text.
const DATE_FONT_SIZE = PROMPT_FONT_SIZE * 1.75;
// The weekday ("Saturday") is 1.2x the date size it used to share.
const WEEKDAY_FONT_SIZE = DATE_FONT_SIZE * 1.2;
const LABEL_FONT_SIZE = PROMPT_FONT_SIZE * 0.8 * 1.75;
const LABEL_LINE_HEIGHT = Math.round(LABEL_FONT_SIZE * 1.25);
const TIME_FONT_SIZE = INPUT_FONT_SIZE * 1.5;
const TIME_LINE_HEIGHT = Math.round(INPUT_LINE_HEIGHT * 1.5 * 1.5);
const TIME_PADDING = 6;
// The visible gap between a label and its time: the label's leading below its
// text, the time's top padding and the time's leading above its text (about
// 33px). Each time is pulled up a quarter of that, so the gap is 0.75x.
const LABEL_TIME_GAP =
  (LABEL_LINE_HEIGHT - LABEL_FONT_SIZE) / 2 + TIME_PADDING + (TIME_LINE_HEIGHT - TIME_FONT_SIZE) / 2;
const TIME_PULL_UP = Math.round(LABEL_TIME_GAP * 0.25);
// The date and fields sit this much lower than SwipeFlow would center them.
const SECTION_OFFSET = 12;

// Controlled: the Journal screen owns the times and saves them when the user
// swipes up to the journal entry.
type SleepFormProps = {
  values: SleepTimes,
  onChange: (values: SleepTimes) => void,
};

// The iOS picker sheet: which field it edits and the time on its wheel.
type Editing = { name: Field, label: string, draft: Date };

// Today's date over two borderless time fields. A field shows its placeholder
// until a time is picked; pickers start from the stored or placeholder time.
export default function SleepForm({ values, onChange }: SleepFormProps) {
  const styles = useThemedStyles(makeStyles);
  const { colors } = useAppTheme();
  const [ editing, setEditing ] = useState<Editing | null>(null);

  const setTime = (name: Field, date: Date) => onChange({ ...values, [name]: formatClockTime(date) });

  // iOS: opens a bottom sheet with the time wheel, kept apart from the flow's
  // swipe gesture; Done saves it. Android: opens the clock dialog.
  const onPress = (name: Field, label: string, defaultTime: string) => {
    const value = clockTimeToDate(values[name] ?? defaultTime);
    if (Platform.OS !== "android") {
      setEditing({ name, label, draft: value });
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

  const onDone = () => {
    if (editing) setTime(editing.name, editing.draft);
    setEditing(null);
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
            <Pressable
              onPress={() => onPress(name, label, defaultTime)}
              style={styles.timeButton}
              accessibilityRole="button"
              accessibilityLabel={`${label}: ${time ? formatClockTime12(time) : "not set"}`}
            >
              <SansProText style={[styles.time, !time && styles.unset]}>
                {time ? formatClockTime12(time) : placeholder}
              </SansProText>
            </Pressable>
          </View>
        );
      })}

      {Platform.OS === "ios" && (
        <Modal
          visible={editing !== null}
          transparent
          animationType="fade"
          onRequestClose={() => setEditing(null)}
        >
          <Pressable
            style={styles.backdrop}
            onPress={() => setEditing(null)}
            accessibilityLabel="Cancel"
          />
          <View style={styles.sheet}>
            <View style={styles.sheetButtons}>
              <Pressable onPress={() => setEditing(null)} accessibilityRole="button" hitSlop={12}>
                <SansProText style={styles.sheetButton}>Cancel</SansProText>
              </Pressable>
              <Pressable onPress={onDone} accessibilityRole="button" hitSlop={12}>
                <SansProText style={[styles.sheetButton, styles.done]}>Done</SansProText>
              </Pressable>
            </View>
            {editing && (
              <DateTimePicker
                value={editing.draft}
                mode="time"
                display="spinner"
                themeVariant={colors.isDark ? "dark" : "light"}
                accessibilityLabel={editing.label}
                onChange={(_event: DateTimePickerEvent, date?: Date) => {
                  if (date) setEditing({ ...editing, draft: date });
                }}
              />
            )}
          </View>
        </Modal>
      )}
    </View>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    width: 320,
    // Doubles the space above SwipeFlow's swipe icon (its 20 gap + 24 margin).
    marginBottom: 44,
    // Shifts only this section down, nearer the screen's center; the swipe
    // icon below stays where it was.
    top: SECTION_OFFSET,
  },
  dateBlock: {
    alignItems: "center",
    // With the first field's marginTop: 80, twice the original 40.
    marginBottom: 60,
  },
  weekday: {
    fontSize: WEEKDAY_FONT_SIZE,
    lineHeight: Math.round(WEEKDAY_FONT_SIZE * 1.25),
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
    lineHeight: LABEL_LINE_HEIGHT,
    opacity: 0.8,
    textAlign: "center",
  },
  timeButton: {
    minWidth: 120,
    marginTop: -TIME_PULL_UP,
    paddingVertical: TIME_PADDING,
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
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
  },
  sheet: {
    backgroundColor: colors.chrome,
    paddingBottom: 32,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  sheetButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  sheetButton: {
    fontSize: PROMPT_FONT_SIZE,
    opacity: 0.8,
  },
  done: {
    opacity: 1,
    fontWeight: "600",
  },
});
