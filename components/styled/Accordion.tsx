import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { ThemeColors } from "@/constants/styles";
import { useAppTheme, useThemedStyles } from "@/context/ThemeContext";

export type AccordionSection = {
  key: string,
  title: string,
  content: string,
};

type AccordionProps = {
  items: AccordionSection[],
};

export default function Accordion({ items }: AccordionProps) {
  const styles = useThemedStyles(makeStyles);
  const { colors } = useAppTheme();
  const [ openKeys, setOpenKeys ] = useState<Set<string>>(new Set());

  const toggle = (key: string) => {
    setOpenKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  return (
    <View>
      {items.map(({ key, title, content }) => {
        const isOpen = openKeys.has(key);

        return (
          <View key={key}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: isOpen }}
              onPress={() => toggle(key)}
              style={styles.titleRow}
            >
              <Text style={styles.title}>{title}</Text>
              <MaterialCommunityIcons
                name={isOpen ? "chevron-up" : "chevron-down"}
                size={24}
                color={colors.text}
              />
            </Pressable>
            {isOpen && (
              <Text style={styles.content}>{content.replace(/[^\S\n]+/g, " ").trim()}</Text>
            )}
          </View>
        );
      })}
    </View>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 2,
    borderBottomColor: colors.text,
  },
  title: {
    flex: 1,
    fontSize: 18,
    color: colors.text,
    padding: 12,
  },
  content: {
    fontSize: 16,
    lineHeight: 28,
    color: colors.text,
    padding: 12,
  },
});
