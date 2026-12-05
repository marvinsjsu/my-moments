import { Image, StyleSheet, View } from "react-native";

import PlantLoader from "@/components/styled/PlantLoader";
import { SansProItalicText, SansProText } from "@/components/styled/SansProText";
import { PROMPT_FONT_SIZE } from "@/components/forms/gratitude/ListForm";
import { CelebrationKind } from "@/utils/dailyEntries";

type GratitudeCelebrationProps = {
  // "confetti": the user's first day; the screen plays confetti over this step.
  // "meme": the first day again, after the confetti has already played once.
  // "memory": a later day; the plant grows above `memory`.
  kind: CelebrationKind,
  // A past gratitude or affirmation, already phrased ("On …, I was grateful for …").
  memory?: string,
};

// Gratitude's Done step, shown after swiping up past the affirmation.
export default function GratitudeCelebration({ kind, memory }: GratitudeCelebrationProps) {
  if (kind === "confetti") {
    return (
      <View style={styles.container}>
        <SansProItalicText style={styles.heading} accessibilityLiveRegion="polite">
          Your first day of gratitude!
        </SansProItalicText>
      </View>
    );
  }

  if (kind === "meme") {
    return (
      <View style={styles.container}>
        {/* An animated GIF that loops; React Native's Image plays GIFs on iOS. */}
        <Image
          source={require("../../assets/memes/future-strengths.gif")}
          accessible
          accessibilityRole="image"
          accessibilityLabel="Meme of a toddler dancing: I don't have weak points, I only have future strengths."
          resizeMode="contain"
          style={styles.meme}
        />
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
  meme: {
    aspectRatio: 1,
    borderRadius: 12,
    maxWidth: 360,
    width: "100%",
  },
  memory: {
    fontSize: 20,
    lineHeight: 28,
    textAlign: "center",
  },
});
