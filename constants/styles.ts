// The app is always dark: a purple gradient background with white text and accents.
export const PRIMARY_COLOR = "#ffffff";
export const SECONDARY_COLOR = "rgba(255, 255, 255, .5)";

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
// white text to stay readable.
export const GRADIENT_COLORS = [PURPLE[700], PURPLE.violet800] as const;

// Solid color for navigation chrome (tab bar, headers) that sits over the gradient.
export const CHROME_COLOR = PURPLE.violet800;

// Text and input colors on top of the gradient.
export const TEXT_COLOR = PRIMARY_COLOR;
export const PLACEHOLDER_COLOR = "rgba(255, 255, 255, 0.5)";
export const INPUT_BORDER_COLOR = SECONDARY_COLOR;

// Unfilled part of the Focus timer's progress ring.
export const RING_TRACK_COLOR = "rgba(255, 255, 255, 0.2)";

// The plant that grows while the daily quote loads (the pot uses PRIMARY_COLOR).
export const PLANT_GREEN = "#4ade80";

// Confetti on the Gratitude celebration (first day only).
export const CONFETTI_COLORS = ["#ffd33d", PLANT_GREEN, "#f472b6", "#38bdf8", "#fb923c", "#ffffff"];

// Connect Four uses a classic blue board so the white empty slots and yellow pieces stand out.
export const CONNECT_FOUR_BOARD_COLOR = "#1d4ed8";

export const STYLES = {
  borderRadius: 10,
};
