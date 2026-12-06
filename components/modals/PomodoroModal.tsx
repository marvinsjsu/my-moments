import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import Modal from "../styled/Modal";
import IconButton from "../buttons/IconButton";
import { ThemeColors } from "@/constants/styles";
import { useAppTheme, useThemedStyles } from "@/context/ThemeContext";

export default function PomodoroModal() {
  const styles = useThemedStyles(makeStyles);
  const { colors } = useAppTheme();

  return (
    <Modal
      openComponent={({ onPress }) => (
        <View style={styles.buttonRow}>
          <IconButton
            accessibilityLabel="About the Pomodoro technique"
            icon={<Ionicons name="information-circle-outline" size={40} color={colors.text} />}
            onPress={onPress}
          />
        </View>
      )}
      closeComponent={({ onPress }) => (
        <IconButton
          accessibilityLabel="Close"
          icon={<Ionicons name="close" size={64} color={colors.text} />}
          onPress={onPress}
        />
      )}
    >
      <SafeAreaView style={styles.content}>
        <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
          <Text style={styles.heading}>Steps</Text>
          <Text style={styles.step}>
            1. add the tasks to focus on, in order
          </Text>
          <Text style={styles.step}>
            2. start the timer (default is 25 mins)
          </Text>
          <Text style={styles.step}>
            3. work on the task until the timer rings
          </Text>
          <Text style={styles.step}>
            4. take a short break (5 mins), then start the next task
          </Text>
          <Text style={styles.step}>
            Every 3 Pomodoros take a longer break (30 mins), then start the count over.
          </Text>
          <Text style={styles.heading}>Pomodoro Principle</Text>
          <Text style={styles.body}>
            Invented in the early 1990s by developer, entrepreneur, and author
            Francesco Cirillo, The Pomodoro Technique was named after the
            tomato-shaped timer he used to track his work as a university
            student.
          </Text>
          <Text style={styles.body}>
            The Pomodoro methodology is simple: When faced with any large task
            or series of tasks, break the work down into short, timed intervals
            (called “Pomodoros”) that are spaced out by short breaks. This
            trains your brain to focus for short periods and helps you
            stay on top of constantly refilling inboxes and deadlines.
            Like brain training games that were popular in the early
            1990s, over time this technique can help to improve
            attention span and concentration.
          </Text>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  buttonRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  content: {
    flex: 1,
    width: "100%",
  },
  scroll: {
    flex: 1,
    width: "100%",
  },
  scrollContent: {
    gap: 16,
    paddingVertical: 16,
  },
  heading: {
    color: colors.text,
    fontSize: 28,
    fontWeight: "bold",
    paddingTop: 16,
    paddingBottom: 16,
  },
  step: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "bold",
  },
  body: {
    color: colors.text,
    fontSize: 20,
  },
});
