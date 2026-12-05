import React, { useMemo, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Stack } from "expo-router";

import {
  MAD_LIB_TEMPLATES,
  MadLibTemplate,
  blankLabel,
  parseStory,
} from "@/constants/madLibs";
import GradientBackground from "@/components/styled/GradientBackground";
import { ThemeColors } from "@/constants/styles";
import { useThemedStyles } from "@/context/ThemeContext";

// Picks a template other than `current`, so "new story" always changes it.
const pickTemplate = (current?: MadLibTemplate): MadLibTemplate => {
  const options = MAD_LIB_TEMPLATES.filter((template) => template !== current);
  return options[Math.floor(Math.random() * options.length)];
};

export default function MadLibsScreen() {
  const styles = useThemedStyles(makeStyles);
  const [ template, setTemplate ] = useState<MadLibTemplate>(() => pickTemplate());
  const [ answers, setAnswers ] = useState<Record<number, string>>({});
  const [ isRevealed, setIsRevealed ] = useState(false);

  const parts = useMemo(() => parseStory(template.story), [template]);
  const blanks = parts
    .map((part, index) => ({ part, index }))
    .filter(({ part }) => "blank" in part);
  const isComplete = blanks.every(({ index }) => (answers[index] ?? "").trim() !== "");

  const handlePressNewStory = () => {
    setTemplate(pickTemplate(template));
    setAnswers({});
    setIsRevealed(false);
  };

  return (
    <GradientBackground>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <Stack.Screen options={{ title: "mad-libs" }} />
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.title}>{template.title}</Text>
          {isRevealed ? (
            <Text style={styles.story}>
              {parts.map((part, index) =>
                "blank" in part ? (
                  <Text key={index} style={styles.filled}>{answers[index].trim()}</Text>
                ) : (
                  part.text
                )
              )}
            </Text>
          ) : (
            blanks.map(({ part, index }) => (
              <View key={index} style={styles.field}>
                <Text style={styles.label}>
                  {"blank" in part ? blankLabel(part.blank) : ""}
                </Text>
                <TextInput
                  style={styles.input}
                  value={answers[index] ?? ""}
                  onChangeText={(text) => setAnswers((prev) => ({ ...prev, [index]: text }))}
                  autoCapitalize="none"
                  autoCorrect={false}
                  accessibilityLabel={"blank" in part ? blankLabel(part.blank) : undefined}
                />
              </View>
            ))
          )}
          <View style={styles.actions}>
            {!isRevealed && (
              <Pressable
                accessibilityRole="button"
                disabled={!isComplete}
                onPress={() => setIsRevealed(true)}
                style={[styles.button, !isComplete && styles.disabled]}
              >
                <Text style={styles.buttonText}>read the story</Text>
              </Pressable>
            )}
            <Pressable
              accessibilityRole="button"
              onPress={handlePressNewStory}
              style={styles.button}
            >
              <Text style={styles.buttonText}>new story</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </GradientBackground>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 24,
    gap: 16,
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: colors.text,
  },
  story: {
    fontSize: 22,
    lineHeight: 36,
    color: colors.text,
  },
  filled: {
    color: colors.text,
    fontWeight: "bold",
  },
  field: {
    gap: 4,
  },
  label: {
    fontSize: 16,
    color: colors.text,
  },
  input: {
    fontSize: 20,
    color: colors.text,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.text,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 16,
    marginTop: 16,
  },
  button: {
    borderWidth: 2,
    borderColor: colors.text,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  disabled: {
    opacity: 0.3,
  },
  buttonText: {
    fontSize: 18,
    color: colors.text,
  },
});
