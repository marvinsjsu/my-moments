import React, { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useForm, Controller } from "react-hook-form";
import { Drawer } from "react-native-drawer-layout";
import { Ionicons } from "@expo/vector-icons";

import FocusModal from "../components/modals/FocusModal";
import FocusListModal from "../components/modals/FocusListModal";
import PomodoroModal from "../components/modals/PomodoroModal";

import TasksPanel from "../components/styled/TasksPanel";
import IconButton from "../components/buttons/IconButton";
import { TasksProvider } from "../context/TasksContext";

import { PURPLE } from "../constants/styles";

// The timer lives in the main view; the tasks list slides in from the right.
export default function FocusScreen() {
  const [ isDrawerOpen, setIsDrawerOpen ] = useState(false);

  return (
    <TasksProvider>
      <Drawer
        open={isDrawerOpen}
        onOpen={() => setIsDrawerOpen(true)}
        onClose={() => setIsDrawerOpen(false)}
        drawerPosition="right"
        drawerType="front"
        renderDrawerContent={() => <TasksPanel />}
      >
        <FocusTimer onOpenTasks={() => setIsDrawerOpen(true)} />
      </Drawer>
    </TasksProvider>
  );
}

function FocusTimer({ onOpenTasks }: { onOpenTasks: () => void }) {
  const [ activity, setActivity ] = useState("");
  const { control, handleSubmit, reset } = useForm();

  return (
    <LinearGradient
      colors={[PURPLE[300], PURPLE.violet800]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.gradient}
    >
      <SafeAreaView style={styles.container}>
        <View style={styles.center}>
          <View style={styles.form}>
            <Text style={styles.heading}>I am focusing on ...</Text>
            <Controller
              render={({ field: {onChange, value}}) => (
                <TextInput
                  style={styles.input}
                  placeholder="coding"
                  value={value}
                  onChangeText={(activity) => {
                    onChange(activity);
                    setActivity(activity);
                  }}
                  autoCapitalize="none"
                  multiline={true}
                  autoCorrect={false}
                  placeholderTextColor="hsla(360, 100%, 100%, 0.20)"
                />
              )}
              control={control}
              rules={{
                required: true,
              }}
              name="activity"
            />
            <FocusModal
              activity={activity}
              backButtonCallback={reset}
            />
          </View>
        </View>
        <View style={styles.footer}>
          <PomodoroModal />
          <IconButton
            accessibilityLabel="Open tasks"
            icon={<Ionicons name="checkbox-outline" size={40} color="white" />}
            onPress={onOpenTasks}
          />
          <FocusListModal />
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 48,
  },
  center: {
    height: "100%",
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  form: {
    width: "100%",
    maxWidth: 500,
    gap: 16,
    alignSelf: "center",
  },
  heading: {
    color: "white",
    fontSize: 24,
    fontWeight: "bold",
  },
  input: {
    width: "70%",
    color: "white",
    fontSize: 30,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "white",
  },
  footer: {
    width: "90%",
    maxWidth: 500,
    flexDirection: "row",
    justifyContent: "space-between",
  },
});
