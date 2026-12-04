import React from "react";
import { View, Text, Button, StyleSheet } from "react-native";

import WorkoutForm from "../components/styled/WorkoutForm";

import { NativeStackHeaderProps } from "@react-navigation/native-stack";
import { WorkoutItemForm } from "../types/data";

export default function PlannerScreen({ navigation }: NativeStackHeaderProps) {

  const handleSubmit = (form: WorkoutItemForm) => {
    alert(`${form.name} - ${form.duration}`);
  };

  return (
    <View style={styles.container}>
      <Text>Habit Tracker Screen</Text>
      {/* <WorkoutForm onSubmit={handleSubmit}/> */}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
