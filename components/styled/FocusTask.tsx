import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import IconButton from "@/components/buttons/IconButton";
import { useTasks } from "@/context/TasksContext";
import { getCurrentTask } from "@/utils/tasks";
import { ThemeColors } from "@/constants/styles";
import { useAppTheme, useThemedStyles } from "@/context/ThemeContext";

// The current task (first one not done) with a button to check it off.
// Checking it off shows the next open task; renders nothing when none is left.
export default function FocusTask() {
  const styles = useThemedStyles(makeStyles);
  const { colors } = useAppTheme();
  const { tasks, isLoaded, toggleTask } = useTasks();
  const task = isLoaded ? getCurrentTask(tasks) : undefined;

  if (!task) return null;

  return (
    <View style={styles.row}>
      <IconButton
        accessibilityLabel={`Mark ${task.title} as done`}
        icon={<Ionicons name="ellipse-outline" size={30} color={colors.text} />}
        onPress={() => toggleTask(task.id)}
      />
      <Text style={styles.title} numberOfLines={2}>
        {task.title}
      </Text>
    </View>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    maxWidth: "90%",
  },
  title: {
    flexShrink: 1,
    color: colors.text,
    fontSize: 20,
  },
});
