import React, { useMemo, useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";

import { SansProBoldText, SansProText } from "./SansProText";
import useThemeColors from "@/hooks/useThemeColors";
import { PRIMARY_YELLOW } from "@/constants/styles";
import { getMonthGrid } from "@/utils/calendar";
import { getDate } from "@/utils/time";

import { ThoughtEntries, ThoughtEntry } from "@/types/data";

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];
const CALENDAR_WIDTH = 320;

type Props = {
  entries: ThoughtEntries,
};

const hasContent = (entry?: ThoughtEntry) => !!entry && (!!entry.journal || !!entry.gratitude);

export default function ThoughtsCalendar({ entries }: Props) {
  const colors = useThemeColors();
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
  const gratitude = entry?.gratitude
    ? [entry.gratitude.gratitude1, entry.gratitude.gratitude2, entry.gratitude.gratitude3].filter(Boolean)
    : [];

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
                  isSelected && { backgroundColor: PRIMARY_YELLOW },
                ]}
                onPress={() => setSelected(key)}
                accessibilityLabel={key}
              >
                {/* SansProText forces the theme font color, which would be unreadable on the yellow highlight. */}
                <Text style={[styles.dayText, { color: isSelected ? "#000" : colors.text }]}>
                  {Number(key.slice(8))}
                </Text>
                {hasContent(entries[key]) && (
                  <View style={[styles.dot, { backgroundColor: isSelected ? "#000" : PRIMARY_YELLOW }]} />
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
