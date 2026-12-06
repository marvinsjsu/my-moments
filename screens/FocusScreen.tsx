import React, { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { Drawer } from "react-native-drawer-layout";
import { Ionicons } from "@expo/vector-icons";

import FocusListModal from "@/components/modals/FocusListModal";
import PomodoroModal from "@/components/modals/PomodoroModal";
import IconButton from "@/components/buttons/IconButton";
import FocusCountdown from "@/components/styled/FocusCountdown";
import GradientBackground from "@/components/styled/GradientBackground";
import SwipeFlow from "@/components/styled/SwipeFlow";
import TasksPanel from "@/components/styled/TasksPanel";
import { TasksProvider } from "@/context/TasksContext";
import { FocusSession, useFocusSession } from "@/hooks/useFocusSession";
import { FOCUS_STEPS, FocusStep } from "@/utils/focus";
import { ThemeColors } from "@/constants/styles";
import { useAppTheme, useThemedStyles } from "@/context/ThemeContext";

// Swipe up from the focus queue to the timer; the tasks list slides in from
// the right.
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
        <FocusFlow onOpenTasks={() => setIsDrawerOpen(true)} />
      </Drawer>
    </TasksProvider>
  );
}

function FocusFlow({ onOpenTasks }: { onOpenTasks: () => void }) {
  // Above the flow, so the timer keeps running on either step.
  const session = useFocusSession();

  return (
    <GradientBackground>
      <SwipeFlow<FocusStep>
        steps={FOCUS_STEPS}
        initialStep="queue"
        renderStep={(step) => step === "queue"
          ? <FocusQueue session={session} onOpenTasks={onOpenTasks} />
          : <FocusCountdown session={session} />
        }
      />
    </GradientBackground>
  );
}

type FocusQueueProps = {
  session: FocusSession,
  onOpenTasks: () => void,
};

// The first step: add the items to focus on, in the order they will run.
function FocusQueue({ session, onOpenTasks }: FocusQueueProps) {
  const styles = useThemedStyles(makeStyles);
  const { colors } = useAppTheme();
  const [ text, setText ] = useState("");
  const { queue, phase } = session;

  const add = () => {
    if (session.addItem(text)) setText("");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>I am focusing on ...</Text>
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="coding"
          value={text}
          onChangeText={setText}
          onSubmitEditing={add}
          // Keep the keyboard up so several items can be added in a row.
          submitBehavior="submit"
          returnKeyType="done"
          autoCapitalize="none"
          autoCorrect={false}
          placeholderTextColor={colors.placeholder}
        />
        <IconButton
          accessibilityLabel="Add focus item"
          disabled={text.trim() === ""}
          icon={<Ionicons name="add-circle-outline" size={36} color={colors.text} />}
          onPress={add}
        />
      </View>
      <View style={styles.icons}>
        <PomodoroModal />
        <IconButton
          accessibilityLabel="Open tasks"
          icon={<Ionicons name="checkbox-outline" size={40} color={colors.text} />}
          onPress={onOpenTasks}
        />
        <FocusListModal />
      </View>
      {queue.length > 0 && (
        <View style={styles.queue}>
          {queue.map((item, index) => {
            const isRunning = index === 0 && phase === "focus";
            return (
              <View key={item.id} style={styles.queueItem}>
                <Text style={styles.queueText} numberOfLines={2}>
                  {index + 1}. {item.activity}
                </Text>
                {isRunning ? (
                  <Ionicons name="timer-outline" size={24} color={colors.text} accessibilityLabel="In progress" />
                ) : (
                  <IconButton
                    accessibilityLabel={`Remove ${item.activity}`}
                    icon={<Ionicons name="close" size={24} color={colors.text} />}
                    onPress={() => session.removeItem(item.id)}
                  />
                )}
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    width: 340,
    maxWidth: "90%",
    alignItems: "center",
  },
  heading: {
    color: colors.text,
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 16,
  },
  inputRow: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  input: {
    flex: 1,
    color: colors.text,
    fontSize: 30,
    textAlign: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.inputBorder,
  },
  // Sits 12 below the input.
  icons: {
    width: "100%",
    marginTop: 12,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  queue: {
    width: "100%",
    marginTop: 24,
    gap: 8,
  },
  queueItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  queueText: {
    flex: 1,
    color: colors.text,
    fontSize: 20,
  },
});
