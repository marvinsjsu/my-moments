import React, { useState } from "react";
import { View, Text, Button, StyleSheet } from "react-native";

import DailyQuote from "../components/styled/DailyQuote";
import SleepForm from "../components/forms/journal/SleepForm";
import GratitudeForm from "../components/forms/journal/GratitudeForm";
import JournalForm from "../components/forms/journal/JournalForm";

import { NativeStackHeaderProps } from "@react-navigation/native-stack";
import { GratitudeFormData, JournalFormData } from "../types/data";

import { JournalSteps } from "../constants";
import useThemeColors from "../hooks/useThemeColors";


export default function JournalScreen({ navigation }: NativeStackHeaderProps) {

  const colors = useThemeColors();
  const [ step, setStep ] = useState<JournalSteps>(JournalSteps.Start);

  const handleSubmitGratitudeForm = (data: GratitudeFormData) => {};
  const handleSubmitJournalForm = (data: JournalFormData) => {};

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <DailyQuote />
      <SleepForm onSubmit={() => {}} />
      {/* <GratitudeForm onSubmit={handleSubmitGratitudeForm} /> */}
      {/* <JournalForm onSubmit={handleSubmitJournalForm} /> */}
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
