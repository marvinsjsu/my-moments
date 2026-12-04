import { useState, useEffect } from "react";
import * as Font from "expo-font";

import { initWorkouts } from "../storage/workout";
import { startJournalInit } from "../storage/journal";
import { migrateDateKeys } from "../storage/migrations";

export default function useCachedResources() {
  const [ isLoadingDone, setIsLoadingDone ] = useState(false);

  useEffect(() => {
    async function loadResourcesAndData() {
      try {
        await Font.loadAsync({
          "sanspro": require("../assets/fonts/SourceSansPro-Regular.ttf"),
          "sanspro-bold": require("../assets/fonts/SourceSansPro-Bold.ttf"),
          "sans3-italic": require("../assets/fonts/SourceSans3-BoldItalic.ttf"),
        });
        await migrateDateKeys();
        await initWorkouts();
      } catch(error) {
        console.warn(error);
      } finally {
        setIsLoadingDone(true);
      }

      // The daily quote needs the network, so never block startup on it.
      startJournalInit();
    }

    loadResourcesAndData();

  }, []);

  return [ isLoadingDone ];
}

