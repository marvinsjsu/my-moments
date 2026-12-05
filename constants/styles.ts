import { AppColor, ThemeMode } from "@/types/data";

// Theme colors are chosen at runtime (Settings → Appearance): a mode (dark or
// light) and an app color (purple or teal). Components read them with
// `useAppTheme()` / `useThemedStyles()` from `context/ThemeContext`, never from
// constants, so every screen follows the user's choice.

// Purple palette (same values NativeBase provided).
export const PURPLE = {
  50: "#faf5ff",
  300: "#d8b4fe",
  500: "#a855f7",
  600: "#9333ea",
  700: "#7e22ce",
  800: "#6b21a8",
  violet100: "#ede9fe",
  violet800: "#5b21b6",
};

// Teal palette (Tailwind teal/cyan), the calmer alternative to purple. Both
// dark stops keep white text readable.
export const TEAL = {
  50: "#f0fdfa",
  100: "#ccfbf1",
  700: "#0f766e",
  800: "#115e59",
  cyan800: "#155e75",
};

// Every color a component may need from the theme.
export type ThemeColors = {
  isDark: boolean,
  // Text, icons, borders and other accents.
  text: string,
  // Dimmed text: disabled buttons, inactive tabs.
  secondary: string,
  placeholder: string,
  inputBorder: string,
  // Unfilled part of the Focus timer's progress ring.
  ringTrack: string,
  // A faint tint of `text`, for highlighted cells and pressed rows.
  subtle: string,
  // Background of a pressed IconButton.
  pressed: string,
  // Content drawn on a surface filled with `text` (e.g. the selected calendar day).
  onText: string,
  // Background gradient shared by every screen.
  gradient: readonly [string, string],
  // Solid color for navigation chrome (tab bar, headers) and panels.
  chrome: string,
  statusBar: "light" | "dark",
};

type AccentPalette = {
  darkGradient: readonly [string, string],
  // Solid accent: text in light mode, text on white surfaces in dark mode.
  solid: string,
  pressedRgb: string,
  solidRgb: string,
  lightGradient: readonly [string, string],
};

const ACCENTS: Record<AppColor, AccentPalette> = {
  purple: {
    darkGradient: [PURPLE[700], PURPLE.violet800],
    solid: PURPLE[800],
    pressedRgb: "147, 51, 234",
    solidRgb: "107, 33, 168",
    lightGradient: [PURPLE[50], PURPLE.violet100],
  },
  teal: {
    darkGradient: [TEAL[700], TEAL.cyan800],
    solid: TEAL[800],
    pressedRgb: "20, 184, 166",
    solidRgb: "17, 94, 89",
    lightGradient: [TEAL[50], TEAL[100]],
  },
};

// Dark mode: the app color as a gradient with white text. Light mode flips it:
// a pale tint of the app color with text in the solid app color.
export const buildThemeColors = (mode: ThemeMode, appColor: AppColor): ThemeColors => {
  const accent = ACCENTS[appColor];

  if (mode === "light") {
    return {
      isDark: false,
      text: accent.solid,
      secondary: `rgba(${accent.solidRgb}, 0.5)`,
      placeholder: `rgba(${accent.solidRgb}, 0.5)`,
      inputBorder: `rgba(${accent.solidRgb}, 0.5)`,
      ringTrack: `rgba(${accent.solidRgb}, 0.2)`,
      subtle: `rgba(${accent.solidRgb}, 0.12)`,
      pressed: `rgba(${accent.solidRgb}, 0.12)`,
      onText: "#ffffff",
      gradient: accent.lightGradient,
      chrome: accent.lightGradient[1],
      statusBar: "dark",
    };
  }

  return {
    isDark: true,
    text: "#ffffff",
    secondary: "rgba(255, 255, 255, 0.5)",
    placeholder: "rgba(255, 255, 255, 0.5)",
    inputBorder: "rgba(255, 255, 255, 0.5)",
    ringTrack: "rgba(255, 255, 255, 0.2)",
    subtle: "rgba(255, 255, 255, 0.2)",
    pressed: `rgba(${accent.pressedRgb}, 0.2)`,
    onText: accent.solid,
    gradient: accent.darkGradient,
    chrome: accent.darkGradient[1],
    statusBar: "light",
  };
};

// The plant that grows while the daily quote loads (the pot uses the theme text color).
export const PLANT_GREEN = "#4ade80";

// Confetti on the Gratitude celebration (first day only).
export const CONFETTI_COLORS = ["#ffd33d", PLANT_GREEN, "#f472b6", "#38bdf8", "#fb923c", "#ffffff"];

// Connect Four uses a classic blue board so the white empty slots and yellow pieces stand out.
export const CONNECT_FOUR_BOARD_COLOR = "#1d4ed8";

export const STYLES = {
  borderRadius: 10,
};
