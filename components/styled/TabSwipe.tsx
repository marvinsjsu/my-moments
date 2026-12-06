import React from "react";
import { StyleSheet, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";

import { FLOW_RESET_PARAM } from "@/constants";
import { getAdjacentTab, nextFlowResetKey } from "@/utils/tabs";

// A horizontal drag past this distance, or a flick faster than SWIPE_VELOCITY,
// changes tab.
const SWIPE_DISTANCE = 60;
const SWIPE_VELOCITY = 500;
// The pan only claims the touch once it moves this far sideways, and gives it
// up once it moves this far vertically, so vertical swipes (SwipeFlow on
// Gratitude/Journal) and scrolling keep working.
const ACTIVE_OFFSET_X = 20;
const FAIL_OFFSET_Y = 20;

// The slice of the tab navigator's navigation prop this component uses.
type TabNavigation = {
  getState: () => { routeNames: readonly string[] },
  navigate: (name: string, params?: Record<string, string>) => void,
};

type TabSwipeProps = {
  routeName: string,
  navigation: TabNavigation,
  children: React.ReactNode,
};

// Wraps each bottom tab (via the tabs layout's `screenLayout`): swiping left
// opens the next tab, swiping right the previous one, wrapping around at the
// ends.
export default function TabSwipe({ routeName, navigation, children }: TabSwipeProps) {
  const goTo = (direction: 1 | -1) => {
    // `routeNames` lists every tab in tab-bar order. `routes` would only list the
    // tabs visited so far, since unvisited tabs aren't loaded yet.
    const tabs = navigation.getState().routeNames;
    const target = getAdjacentTab(tabs, routeName, direction);
    // A new FLOW_RESET_PARAM value tells Gratitude and Journal to start over at
    // their first step; other tabs ignore it.
    if (target) navigation.navigate(target, { [FLOW_RESET_PARAM]: nextFlowResetKey() });
  };

  const pan = Gesture.Pan()
    .runOnJS(true)
    .activeOffsetX([ -ACTIVE_OFFSET_X, ACTIVE_OFFSET_X ])
    .failOffsetY([ -FAIL_OFFSET_Y, FAIL_OFFSET_Y ])
    .onEnd(({ translationX, velocityX }) => {
      // A drag that is flicked back the other way at release doesn't count.
      if (translationX < 0 && (translationX < -SWIPE_DISTANCE || velocityX < -SWIPE_VELOCITY)) goTo(1);
      else if (translationX > 0 && (translationX > SWIPE_DISTANCE || velocityX > SWIPE_VELOCITY)) goTo(-1);
    });

  return (
    <GestureDetector gesture={pan}>
      <View style={styles.container}>{children}</View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
