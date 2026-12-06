import React, { useEffect, useState } from "react";
import { Linking, View, StyleSheet } from "react-native";
import { useIsFocused } from "expo-router";

import PlantLoader from "./PlantLoader";
import { SansProItalicText, SansProText } from "./SansProText";
import { getDailyQuote, getFallbackQuote, peekDailyQuote, startJournalInit } from "../../storage/journal";
import { ZenQuotesURL } from "../../constants/api";

import { DailyQuoteItem } from "../../types/data";

export default function DailyQuote() {
  // Starts from the quote already in memory, so a cached quote shows without
  // the plant loader.
  const [ quote, setQuote ] = useState<DailyQuoteItem | null>(() => peekDailyQuote() ?? null);
  const isFocused = useIsFocused();

  useEffect(() => {
    if (!isFocused) return;

    let isMounted = true;

    const loadDailyQuote = async () => {
      // Waits for the request started at app launch, or retries it if it failed.
      await startJournalInit();
      const dailyQuote = await getDailyQuote();

      if (isMounted) {
        setQuote(dailyQuote ?? getFallbackQuote());
      }
    };

    loadDailyQuote();

    return () => {
      isMounted = false;
    };
  }, [isFocused]);

  if (!quote) return <PlantLoader />;

  return(
    <View style={styles.container}>
      <SansProItalicText style={styles.quote}>
        {quote.quoteText}
      </SansProItalicText>
      <SansProText style={styles.author}>
        {quote.quoteAuthor}
      </SansProText>
      {/* ZenQuotes' free tier asks for this credit; older and fallback quotes skip it. */}
      {quote.source === "zenquotes" && (
        <SansProText
          style={styles.credit}
          accessibilityRole="link"
          onPress={() => Linking.openURL(ZenQuotesURL)}
        >
          Inspirational quotes provided by ZenQuotes API
        </SansProText>
      )}
    </View>
  );
}

// The gap from the quote to the swipe-up icon was 64 (this container's
// padding 10 + margin 10, SwipeFlow's gap 20 and the icon's margin 24); it is
// 1.5x that (96), so the bottom margin grows by 32.
const HINT_SPACING_EXTRA = 32;

const styles = StyleSheet.create({
  container: {
    padding: 10,
    margin: 10,
    marginBottom: 10 + HINT_SPACING_EXTRA,
  },
  // Bold italic (SansProItalicText). 1.5x the previous 30 / 38 (itself 1.25x
  // the base 24), with the line height then raised 1.25x (57 -> 71).
  quote: {
    fontSize: 45,
    lineHeight: 71,
    textAlign: "center",
  },
  // Upright; the gap above it is 1.75x the previous 8.
  author: {
    fontSize: 20,
    marginTop: 14,
    textAlign: "center",
  },
  credit: {
    fontSize: 12,
    marginTop: 16,
    opacity: 0.6,
    textAlign: "center",
    textDecorationLine: "underline",
  },
});
