import React from "react";
import { ScrollView, StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import Accordion, { AccordionSection } from "@/components/styled/Accordion";
import GradientBackground from "@/components/styled/GradientBackground";
import { ThemeColors } from "@/constants/styles";
import { useThemedStyles } from "@/context/ThemeContext";

const SECTIONS: AccordionSection[] = [
  {
    key: "why-journal",
    title: "Why the gratitude and journal sections?",
    content: `
      I recently learned how important it is to keep track of our thoughts, and one
      way we can do this is by keeping a journal.  The gratitude and journal sections
      of this app are based on the Best Journal Ever (can find this on Amazon).  It offers a
      quote we can think about, allows us to write what we're grateful for, and
      our aspiration for the day.  Then we can write whatever it is that's
      occupying our minds.
    `,
  },
  {
    key: "why-focus",
    title: "Why the focus section?",
    content: `
      The logo of this app is based on a version of Enzo art.  It is said that
      we can never draw a perfect circle, but we can reach nearest perfection
      when are fully focused with our brush stroke.  This just means to do a
      task well, we need to focus.  And, to help with this is the Pomodoro
      technique, which says, for the next following minutes, all my effort
      and thoughts are going to be on this single task.  This section of
      the app is inspired by this technique.
    `,
  },
  {
    key: "why-games",
    title: "Why the games on this app?",
    content: `
      Too often, being in waiting rooms for appointments, my older daughter and I
      would try to find things to do together to pass time before being
      called in. At one of these appointments, I thought why not find and
      download a "Connect-Four" game from the Apple App store - Sophia loves
      trying to beat me in this game 😝😉😊. We ended up downloading a few,
      and all of these had us go through a bunch of ads for other games
      before we could play. Well, I thought why not build an app with a
      few of the games my daughter enjoyed and make it without any ads.
    `,
  },
];

export default function AboutScreen() {
  const styles = useThemedStyles(makeStyles);

  return (
    <GradientBackground>
      <SafeAreaView style={styles.container} edges={[ "left", "right", "bottom" ]}>
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.dedication}>
            This app is dedicated to my daughters, Sophia and Malia 💕
          </Text>
          <Accordion items={SECTIONS} />
        </ScrollView>
      </SafeAreaView>
    </GradientBackground>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  dedication: {
    fontSize: 24,
    lineHeight: 36,
    color: colors.text,
    paddingVertical: 20,
  },
});
