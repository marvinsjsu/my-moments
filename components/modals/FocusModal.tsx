import React, { useState } from "react";
import { StyleSheet, Vibration, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import Modal from "../../components/styled/Modal";
import IconButton from "../buttons/IconButton";
import NextButton from "../buttons/ControlButton";
import SuccessImage from "../styled/SuccessImage";
import FocusCountdown from "../styled/FocusCountdown";

import { clearFocusEntries } from "../../storage/focus";
import { useAppTheme } from "@/context/ThemeContext";

const ONE_SECOND_IN_MS = 1000;

const VIBRATION_PATTERN = [
  1 * ONE_SECOND_IN_MS,
  1 * ONE_SECOND_IN_MS,
  1 * ONE_SECOND_IN_MS,
  1 * ONE_SECOND_IN_MS,
  1 * ONE_SECOND_IN_MS,
];

type PressTextProps = {
  activity: string,
  nextButtonCallback?: () => any,
  backButtonCallback?: () => any,
};

type FocusModalProps =  PressTextProps;

export default function FocusModal({
  activity,
  nextButtonCallback = () => {},
  backButtonCallback = () => {},
}: FocusModalProps) {
  const { colors } = useAppTheme();
  const [ isDone, setIsDone ] = useState(false);

  return (
    <Modal
      openComponent={({ onPress: onModalPress }) => (
        <View style={styles.buttonRow}>
          <NextButton
            onPress={async () => {
              setIsDone(false);
              onModalPress();
              nextButtonCallback();
              // await clearFocusEntries();
            }}
            disabled={activity === ""}
          />
        </View>
      )}
      closeComponent={({ onPress }) => (
        <IconButton
          accessibilityLabel="Close"
          onPress={() => {
            onPress();
            backButtonCallback();
          }}
          icon={<Ionicons name="close" size={64} color={colors.text} />}
        />
      )}
    >
      <View style={styles.content}>
        {isDone ? (
          <SuccessImage />
        ) : (
          <FocusCountdown
            activity={activity}
            onComplete={() => Vibration.vibrate(VIBRATION_PATTERN)}
            onDone={() => setIsDone(true)}
          />
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  buttonRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  content: {
    flex: 1,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
});
