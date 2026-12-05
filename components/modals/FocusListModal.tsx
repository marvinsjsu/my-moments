import React, { useState, useEffect } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import Modal from "../../components/styled/Modal";
import IconButton from "../buttons/IconButton";

import { getFocusEntries } from "../../storage/focus";
import { secondsToMinutes } from "../../utils/time";
import { PURPLE } from "../../constants/styles";

import { FocusItem } from "../../types/data";

export default function FocusListModal() {
  const [ focusItems, setFocusItems ] = useState<FocusItem[]>([]);
  const [ currTime, setCurrTime ] = useState<number>(0);

  useEffect(() => {
    const loadFocusItems = async () => {
      const focusEntries = await getFocusEntries();
      if (focusEntries?.length > 0) {
        setFocusItems(focusEntries);
      }
    };
    loadFocusItems();
  }, [currTime]);

  const setCurrentTime = () => {
    const now = Date.now();
    setCurrTime(now);
  };

  return (
    <Modal
      openComponent={({ onPress }) => (
        <View style={styles.buttonRow}>
          <IconButton
            accessibilityLabel="Focus history"
            icon={<Ionicons name="list" size={40} color="white" />}
            onPress={() => {
              onPress();
              setCurrentTime();
            }}
          />
        </View>
      )}
      closeComponent={({ onPress }) => (
        <IconButton
          accessibilityLabel="Close"
          onPress={onPress}
          icon={<Ionicons name="close" size={64} color={PURPLE[500]} />}
        />
      )}
    >
      <SafeAreaView style={styles.content}>
        {focusItems.length > 0 ? (
          <View style={styles.list}>
            <Text style={styles.heading}>I&apos;ve focused on ...</Text>
            <FlatList
              style={styles.flatList}
              data={focusItems}
              keyExtractor={(item, index) => `${item.activity}${index}`}
              renderItem={({ item }) => (
                <Text style={styles.item}>
                  {item.activity} for {secondsToMinutes(item.duration)[1]} mins
                </Text>
              )}
            />
          </View>
        ) : (
          <View style={styles.empty}>
            <Text style={styles.emptyHeading}>
              I have not focused on anything with MyMoments yet ...
            </Text>
          </View>
        )}
      </SafeAreaView>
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
    justifyContent: "center",
    alignItems: "center",
  },
  list: {
    flex: 1,
    justifyContent: "flex-end",
    gap: 16,
  },
  heading: {
    color: PURPLE[800],
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 16,
  },
  flatList: {
    width: "100%",
    marginBottom: 16,
  },
  item: {
    color: PURPLE[800],
    textAlign: "left",
    fontSize: 30,
    lineHeight: 40,
    marginBottom: 28,
  },
  empty: {
    alignItems: "center",
    justifyContent: "center",
  },
  emptyHeading: {
    color: PURPLE[800],
    fontSize: 40,
    fontWeight: "bold",
  },
});
