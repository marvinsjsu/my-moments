// The app is always dark: a purple gradient background with yellow accents.
export const PRIMARY_YELLOW = "rgba(255, 211, 61, 1)";
export const SECONDARY_YELLOW = "rgba(255, 211, 61, .5)";

// Purple palette (same values NativeBase provided).
export const PURPLE = {
  300: "#d8b4fe",
  500: "#a855f7",
  600: "#9333ea",
  700: "#7e22ce",
  800: "#6b21a8",
  violet800: "#5b21b6",
  pressed: "rgba(147, 51, 234, 0.2)",
};

// Background gradient shared by every screen. Both stops are dark enough for
// PRIMARY_YELLOW text to stay readable (about 5:1 contrast or better).
export const GRADIENT_COLORS = [PURPLE[700], PURPLE.violet800] as const;

// Solid color for navigation chrome (tab bar, headers) that sits over the gradient.
export const CHROME_COLOR = PURPLE.violet800;

// Text and input colors on top of the gradient.
export const TEXT_COLOR = PRIMARY_YELLOW;
export const PLACEHOLDER_COLOR = "rgba(255, 255, 255, 0.5)";
export const INPUT_BORDER_COLOR = SECONDARY_YELLOW;

// Unfilled part of the Focus timer's progress ring.
export const RING_TRACK_COLOR = "rgba(255, 211, 61, 0.2)";

// The plant that grows while the daily quote loads (the pot uses PRIMARY_YELLOW).
export const PLANT_GREEN = "#4ade80";

// Confetti on the Gratitude celebration (first day only).
export const CONFETTI_COLORS = [PRIMARY_YELLOW, PLANT_GREEN, "#f472b6", "#38bdf8", "#fb923c", "#ffffff"];

export const STYLES = {
  borderRadius: 10,
};
