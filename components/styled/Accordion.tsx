import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { PRIMARY_YELLOW } from "@/constants/styles";

export type AccordionSection = {
  key: string,
  title: string,
  content: string,
};

type AccordionProps = {
  items: AccordionSection[],
};

export default function Accordion({ items }: AccordionProps) {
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
                color={PRIMARY_YELLOW}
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

const styles = StyleSheet.create({
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 2,
    borderBottomColor: PRIMARY_YELLOW,
  },
  title: {
    flex: 1,
    fontSize: 18,
    color: PRIMARY_YELLOW,
    padding: 12,
  },
  content: {
    fontSize: 16,
    lineHeight: 28,
    color: PRIMARY_YELLOW,
    padding: 12,
  },
});
