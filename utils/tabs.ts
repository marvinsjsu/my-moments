// The tab to show after a horizontal swipe: `direction` 1 is the next tab
// (swipe left), -1 the previous one (swipe right). Wraps around at both ends,
// so swiping right on the first tab opens the last. Returns null when
// `current` isn't one of `tabs` or there is only one tab.
export function getAdjacentTab<T>(tabs: readonly T[], current: T, direction: 1 | -1): T | null {
  const index = tabs.indexOf(current);
  if (index === -1 || tabs.length < 2) return null;
  return tabs[(index + direction + tabs.length) % tabs.length];
}

let flowResetCount = 0;

// A value never returned before in this app session, for TabSwipe's
// FLOW_RESET_PARAM: each swipe gets its own, so the tab it opens can tell a new
// swipe from the last one.
export function nextFlowResetKey(): string {
  flowResetCount += 1;
  return String(flowResetCount);
}
