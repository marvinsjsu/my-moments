import React, { useEffect, useState } from "react";
import { View, StyleSheet } from "react-native";
import { useIsFocused } from "expo-router";

import { SansProBoldText } from "./SansProText";
import { getDailyQuote, getFallbackQuote, startJournalInit } from "../../storage/journal";

import { DailyQuoteItem } from "../../types/data";

export default function DailyQuote() {
  const [ quote, setQuote ] = useState<DailyQuoteItem | null>(null);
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

  if (!quote) return null;

  return(
    <View style={styles.container}>
      <SansProBoldText style={styles.quote}>
        &quot;{quote.quoteText}&quot;
      </SansProBoldText>
      <SansProBoldText style={styles.author}>
        - {quote.quoteAuthor}
      </SansProBoldText>
    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    padding: 10,
    margin: 10,
  },
  // 1.25x the base sizes (24 / 16).
  quote: {
    fontSize: 30,
    lineHeight: 38,
    fontWeight: "700",
    fontFamily: "sans3-italic",
  },
  author: {
    fontSize: 20,
    marginTop: 8,
    fontWeight: "500",
    textAlign: "right",
  }
});
