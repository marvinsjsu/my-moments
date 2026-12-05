
// Theme constants shared with the sibling MyMoment app.
export const PRIMARY_GRAY = "rgba(37, 41, 46, 1)";
export const PRIMARY_YELLOW = "rgba(255, 211, 61, 1)";
export const SECONDARY_YELLOW = "rgba(255, 211, 61, .5)";

// Purple palette used by the Focus UI (same values NativeBase provided).
export const PURPLE = {
  300: "#d8b4fe",
  500: "#a855f7",
  600: "#9333ea",
  700: "#7e22ce",
  800: "#6b21a8",
  violet800: "#5b21b6",
  pressed: "rgba(147, 51, 234, 0.2)",
};

export const STYLES = {
  borderRadius: 10,
};

export const COLORS = {
  mainBackground: "#FFF",
  moodIconDefault: "#AAA",
  moodIconSelected: "#000",
  lightThemeFont: "#000",
  darkThemeFont: "#FFF",
};

// Shared light/dark palettes. Consume them through hooks/useThemeColors.
export const THEME_COLORS = {
  light: {
    background: "#FFF",
    surface: "#FFF",
    text: "#000",
    icon: "#000",
    border: "#BAB4B4",
    inputBorder: "#7D7373",
    placeholder: "#999",
    moodIconDefault: "#AAA",
    moodIconSelected: "#000",
  },
  dark: {
    background: "#000",
    surface: "#1C1C1E",
    text: "#FFF",
    icon: "#FFF",
    border: "#48484A",
    inputBorder: "#8E8E93",
    placeholder: "#8E8E93",
    moodIconDefault: "#636366",
    moodIconSelected: "#FFF",
  },
};
