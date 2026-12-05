import React from "react";
import { StyleSheet } from "react-native";

import { SansProBoldText, SansProText } from "./SansProText";
import GradientBackground from "./GradientBackground";

type PlaceholderScreenProps = {
  title: string,
  message: string,
  children?: React.ReactNode,
};

export default function PlaceholderScreen({ title, message, children }: PlaceholderScreenProps) {
  return (
    <GradientBackground style={styles.container}>
      <SansProBoldText style={styles.title}>{title}</SansProBoldText>
      <SansProText>{message}</SansProText>
      {children}
    </GradientBackground>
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
