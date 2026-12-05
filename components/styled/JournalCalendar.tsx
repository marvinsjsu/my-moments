import React, { useMemo, useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";

import { SansProBoldText, SansProText } from "./SansProText";
import { useAppTheme } from "@/context/ThemeContext";
import { getMonthGrid } from "@/utils/calendar";
import { hasContent } from "@/utils/dailyEntries";
import { formatClockTime12, getDate } from "@/utils/time";

import { DailyEntries, GratitudeFormData, TodayGreatFormData } from "@/types/data";

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];
const CALENDAR_WIDTH = 320;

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

      <View style={styles.detail}>
        <SansProBoldText>{selected}</SansProBoldText>
        {!hasContent(entry) && (
          <SansProText>No entry for this day.</SansProText>
        )}
        {gratitude.length > 0 && (
          <>
            <SansProBoldText style={styles.label}>Grateful for</SansProBoldText>
            {gratitude.map((g, i) => (
              <SansProText key={i}>{i + 1}. {g}</SansProText>
            ))}
          </>
        )}
        {great.length > 0 && (
          <>
            <SansProBoldText style={styles.label}>Today would be great if</SansProBoldText>
            {great.map((g, i) => (
              <SansProText key={i}>{i + 1}. {g}</SansProText>
            ))}
          </>
        )}
        {!!entry?.affirmation && (
          <>
            <SansProBoldText style={styles.label}>Affirmation</SansProBoldText>
            <SansProText>{entry.affirmation}</SansProText>
          </>
        )}
        {!!entry?.sleep && (
          <>
            <SansProBoldText style={styles.label}>Sleep</SansProBoldText>
            {!!entry.sleep.bedtime && (
              <SansProText>Went to sleep: {formatClockTime12(entry.sleep.bedtime)}</SansProText>
            )}
            {!!entry.sleep.wakeTime && (
              <SansProText>Woke up: {formatClockTime12(entry.sleep.wakeTime)}</SansProText>
            )}
          </>
        )}
        {!!entry?.journal && (
          <>
            <SansProBoldText style={styles.label}>Journal</SansProBoldText>
            <SansProText>{entry.journal}</SansProText>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: CALENDAR_WIDTH },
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
  detail: { marginTop: 16, gap: 4 },
  label: { marginTop: 8 },
});
