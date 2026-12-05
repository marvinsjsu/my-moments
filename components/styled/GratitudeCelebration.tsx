import { StyleSheet, View } from "react-native";

import PlantLoader from "@/components/styled/PlantLoader";
import { SansProItalicText, SansProText } from "@/components/styled/SansProText";
import { PROMPT_FONT_SIZE } from "@/components/forms/gratitude/ListForm";

type GratitudeCelebrationProps = {
  // The user's first day: the screen plays confetti over this step instead.
  isFirstDay: boolean,
  // A past gratitude or affirmation, already phrased ("On …, I was grateful for …").
  memory?: string,
};

// Gratitude's Done step, shown after swiping up past the affirmation.
export default function GratitudeCelebration({ isFirstDay, memory }: GratitudeCelebrationProps) {
  if (isFirstDay) {
    return (
      <View style={styles.container}>
        <SansProItalicText style={styles.heading} accessibilityLiveRegion="polite">
          Your first day of gratitude!
        </SansProItalicText>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <PlantLoader once />
      {memory && (
        <SansProText style={styles.memory} accessibilityLiveRegion="polite">
          {memory}
        </SansProText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  heading: {
    fontSize: PROMPT_FONT_SIZE,
    textAlign: "center",
  },
  memory: {
    fontSize: 20,
    lineHeight: 28,
    textAlign: "center",
  },
});
