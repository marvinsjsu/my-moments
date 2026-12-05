import React from "react";
import { StyleSheet, View } from "react-native";

import { SansProBoldText, SansProText } from "./SansProText";
import useThemeColors from "../../hooks/useThemeColors";

type PlaceholderScreenProps = {
  title: string,
  message: string,
  children?: React.ReactNode,
};

export default function PlaceholderScreen({ title, message, children }: PlaceholderScreenProps) {
  const colors = useThemeColors();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <SansProBoldText style={styles.title}>{title}</SansProBoldText>
      <SansProText>{message}</SansProText>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    padding: 20,
  },
  title: {
    fontSize: 24,
  },
});
