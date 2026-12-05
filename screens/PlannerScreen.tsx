import React from "react";
import { View, Text, Button, StyleSheet } from "react-native";

import WorkoutForm from "../components/styled/WorkoutForm";
import { SansProText } from "../components/styled/SansProText";
import useThemeColors from "../hooks/useThemeColors";

import { NativeStackHeaderProps } from "@react-navigation/native-stack";
import { WorkoutItemForm } from "../types/data";

export default function PlannerScreen({ navigation }: NativeStackHeaderProps) {

  const colors = useThemeColors();

  const handleSubmit =(form: WorkoutItemForm) => {
    alert(`${form.name} - ${form.duration}`);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <SansProText>Habit Tracker Screen</SansProText>
      {/* <WorkoutForm onSubmit={handleSubmit}/> */}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
