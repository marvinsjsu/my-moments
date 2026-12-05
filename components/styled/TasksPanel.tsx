import React, { useState } from "react";
import { FlatList, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import IconButton from "@/components/buttons/IconButton";
import { useTasks } from "@/context/TasksContext";
import { PURPLE } from "@/constants/styles";

export default function TasksPanel() {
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
          placeholderTextColor="hsla(360, 100%, 100%, 0.40)"
          value={title}
          onChangeText={setTitle}
          onSubmitEditing={submit}
          returnKeyType="done"
          autoCorrect={false}
        />
        <IconButton
          accessibilityLabel="Add task"
          icon={<Ionicons name="add-circle" size={36} color="white" />}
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
                  color="white"
                />
              }
              onPress={() => toggleTask(item.id)}
            />
            <Text style={[styles.title, item.completed && styles.done]}>
              {item.title}
            </Text>
            <IconButton
              accessibilityLabel={`Remove ${item.title}`}
              icon={<Ionicons name="trash-outline" size={26} color="white" />}
              onPress={() => removeTask(item.id)}
            />
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: PURPLE.violet800,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  heading: {
    color: "white",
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
    color: "white",
    fontSize: 20,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "white",
  },
  empty: {
    color: PURPLE[300],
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
    color: "white",
    fontSize: 20,
  },
  done: {
    textDecorationLine: "line-through",
    opacity: 0.5,
  },
});
