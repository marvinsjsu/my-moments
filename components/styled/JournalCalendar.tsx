import React, { useMemo, useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";

import { SansProBoldText, SansProText } from "./SansProText";
import { SwipeFlowScrollView } from "./SwipeFlow";
import { useAppTheme } from "@/context/ThemeContext";
import { getMonthGrid } from "@/utils/calendar";
import { hasContent } from "@/utils/dailyEntries";
import { formatClockTime12, formatDayHeading, getDate } from "@/utils/time";

import { DailyEntries, GratitudeFormData, TodayGreatFormData } from "@/types/data";

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];
const CALENDAR_WIDTH = 320;

// The selected day's details: text is 1.5x React Native's 14px default with a
// 1.5x line height; the date and section headings are 1.3125x that text
// (0.75x of the former 1.75x).
const DETAIL_FONT_SIZE = 21;
const DETAIL_LINE_HEIGHT = DETAIL_FONT_SIZE * 1.5;
const HEADING_FONT_SIZE = DETAIL_FONT_SIZE * 1.75 * 0.75;
// The selected date ("Saturday - December 5, 2026") is 0.75x the headings.
const DATE_FONT_SIZE = HEADING_FONT_SIZE * 0.75;
// Space between the calendar grid and the date (1.5x the former 16px).
const DETAIL_MARGIN_TOP = 24;

type Props = {
  entries: DailyEntries,
};

// Non-blank answers of a three-item list step, in order.
const listItems = (list?: GratitudeFormData | TodayGreatFormData): string[] =>
  list ? Object.values(list).filter(Boolean) : [];

export default function JournalCalendar({ entries }: Props) {
  const { colors } = useAppTheme();
  const today = getDate();
  const [ cursor, setCursor ] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const [ selected, setSelected ] = useState<string>(today);

  const weeks = useMemo(() => getMonthGrid(cursor.year, cursor.month), [cursor]);
  const title = new Date(cursor.year, cursor.month, 1)
    .toLocaleDateString(undefined, { month: "long", year: "numeric" });

  const shiftMonth = (delta: number) => {
    const next = new Date(cursor.year, cursor.month + delta, 1);
    setCursor({ year: next.getFullYear(), month: next.getMonth() });
  };

  const entry = entries[selected];
  const gratitude = listItems(entry?.gratitude);
  const great = listItems(entry?.great);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => shiftMonth(-1)} hitSlop={12} accessibilityLabel="Previous month">
          <SansProBoldText style={styles.arrow}>{"<"}</SansProBoldText>
        </Pressable>
        <SansProBoldText style={styles.title}>{title}</SansProBoldText>
        <Pressable onPress={() => shiftMonth(1)} hitSlop={12} accessibilityLabel="Next month">
          <SansProBoldText style={styles.arrow}>{">"}</SansProBoldText>
        </Pressable>
      </View>

      <View style={styles.row}>
        {WEEKDAYS.map((d, i) => (
          <View key={i} style={styles.cell}>
            <SansProBoldText>{d}</SansProBoldText>
          </View>
        ))}
      </View>

      {weeks.map((week, wi) => (
        <View key={wi} style={styles.row}>
          {week.map((key, di) => {
            if (!key) return <View key={di} style={styles.cell} />;
            const isSelected = key === selected;
            return (
              <Pressable
                key={key}
                style={[
                  styles.cell,
                  key === today && { borderColor: colors.inputBorder, borderWidth: 1 },
                  isSelected && { backgroundColor: colors.text },
                ]}
                onPress={() => setSelected(key)}
                accessibilityLabel={key}
              >
                {/* SansProText forces the theme text color, which would be unreadable on the highlight (filled with that color). */}
                <Text style={[styles.dayText, { color: isSelected ? colors.onText : colors.text }]}>
                  {Number(key.slice(8))}
                </Text>
                {hasContent(entries[key]) && (
                  <View style={[styles.dot, { backgroundColor: isSelected ? colors.onText : colors.text }]} />
                )}
              </Pressable>
            );
          })}
        </View>
      ))}

      <SansProBoldText style={styles.date}>{formatDayHeading(selected)}</SansProBoldText>

      {/* Only the details scroll; the month grid and the date above stay put. */}
      <SwipeFlowScrollView
        style={styles.detailScroll}
        contentContainerStyle={styles.detail}
        showsVerticalScrollIndicator={false}
      >
        {!hasContent(entry) && (
          <SansProText style={styles.text}>No entry for this day.</SansProText>
        )}
        {gratitude.length > 0 && (
          <>
            <SansProBoldText style={[styles.heading, styles.label]}>Grateful for</SansProBoldText>
            {gratitude.map((g, i) => (
              <SansProText key={i} style={styles.text}>{i + 1}. {g}</SansProText>
            ))}
          </>
        )}
        {great.length > 0 && (
          <>
            <SansProBoldText style={[styles.heading, styles.label]}>Today would be great if</SansProBoldText>
            {great.map((g, i) => (
              <SansProText key={i} style={styles.text}>{i + 1}. {g}</SansProText>
            ))}
          </>
        )}
        {!!entry?.affirmation && (
          <>
            <SansProBoldText style={[styles.heading, styles.label]}>Affirmation</SansProBoldText>
            <SansProText style={styles.text}>{entry.affirmation}</SansProText>
          </>
        )}
        {!!entry?.sleep && (
          <>
            <SansProBoldText style={[styles.heading, styles.label]}>Sleep</SansProBoldText>
            {!!entry.sleep.bedtime && (
              <SansProText style={styles.text}>Went to sleep: {formatClockTime12(entry.sleep.bedtime)}</SansProText>
            )}
            {!!entry.sleep.wakeTime && (
              <SansProText style={styles.text}>Woke up: {formatClockTime12(entry.sleep.wakeTime)}</SansProText>
            )}
          </>
        )}
        {!!entry?.journal && (
          <>
            <SansProBoldText style={[styles.heading, styles.label]}>Journal</SansProBoldText>
            <SansProText style={styles.text}>{entry.journal}</SansProText>
          </>
        )}
      </SwipeFlowScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  // Fills the pinned step's height, so the details below the grid can scroll.
  container: { width: CALENDAR_WIDTH, flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  title: { fontSize: 18 },
  arrow: { fontSize: 22, paddingHorizontal: 10 },
  row: { flexDirection: "row" },
  cell: {
    width: CALENDAR_WIDTH / 7,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 20,
  },
  dayText: { fontFamily: "sanspro", fontSize: 16 },
  dot: { width: 5, height: 5, borderRadius: 3, marginTop: 2 },
  date: {
    fontSize: DATE_FONT_SIZE,
    lineHeight: DATE_FONT_SIZE * 1.2,
    marginTop: DETAIL_MARGIN_TOP,
    marginBottom: 4,
  },
  detailScroll: { flex: 1 },
  detail: { gap: 4, paddingBottom: 16 },
  heading: { fontSize: HEADING_FONT_SIZE, lineHeight: HEADING_FONT_SIZE * 1.2 },
  text: { fontSize: DETAIL_FONT_SIZE, lineHeight: DETAIL_LINE_HEIGHT },
  label: { marginTop: 16 },
});
