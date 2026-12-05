import React, { useState } from "react";
import { FlatList, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import IconButton from "@/components/buttons/IconButton";
import { useTasks } from "@/context/TasksContext";
import { ThemeColors } from "@/constants/styles";
import { useAppTheme, useThemedStyles } from "@/context/ThemeContext";

export default function TasksPanel() {
  const styles = useThemedStyles(makeStyles);
  const { colors } = useAppTheme();
  const { tasks, addTask, toggleTask, removeTask } = useTasks();
  const [ title, setTitle ] = useState("");

  const submit = () => {
    if (!title.trim()) return;
    addTask(title);
    setTitle("");
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.heading}>Tasks</Text>
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Add a task"
          placeholderTextColor={colors.placeholder}
          value={title}
          onChangeText={setTitle}
          onSubmitEditing={submit}
          returnKeyType="done"
          autoCorrect={false}
        />
        <IconButton
          accessibilityLabel="Add task"
          icon={<Ionicons name="add-circle" size={36} color={colors.text} />}
          onPress={submit}
          disabled={!title.trim()}
        />
      </View>
      <FlatList
        data={tasks}
        keyExtractor={(task) => task.id}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={<Text style={styles.empty}>No tasks yet.</Text>}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <IconButton
              accessibilityLabel={item.completed ? "Mark as not done" : "Mark as done"}
              icon={
                <Ionicons
                  name={item.completed ? "checkmark-circle" : "ellipse-outline"}
                  size={30}
                  color={colors.text}
                />
              }
              onPress={() => toggleTask(item.id)}
            />
            <Text style={[styles.title, item.completed && styles.done]}>
              {item.title}
            </Text>
            <IconButton
              accessibilityLabel={`Remove ${item.title}`}
              icon={<Ionicons name="trash-outline" size={26} color={colors.text} />}
              onPress={() => removeTask(item.id)}
            />
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.chrome,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  heading: {
    color: colors.text,
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 16,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
  },
  input: {
    flex: 1,
    color: colors.text,
    height: 48,
    fontSize: 18,
    paddingHorizontal: 8,
    borderWidth: 2,
    borderColor: colors.inputBorder,
    borderRadius: 8,
  },
  empty: {
    color: colors.placeholder,
    fontSize: 18,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 4,
  },
  title: {
    flex: 1,
    color: colors.text,
    fontSize: 20,
  },
  done: {
    textDecorationLine: "line-through",
    opacity: 0.5,
  },
});
