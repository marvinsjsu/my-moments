import { buildThemeColors, PURPLE, TEAL } from "@/constants/styles";
import { DEFAULT_THEME_SETTINGS, parseThemeSettings } from "@/utils/theme";

describe("parseThemeSettings", () => {
  it("defaults to dark purple when nothing is stored", () => {
    expect(parseThemeSettings(undefined)).toEqual({ mode: "dark", appColor: "purple" });
    expect(parseThemeSettings(null)).toEqual(DEFAULT_THEME_SETTINGS);
    expect(parseThemeSettings("light")).toEqual(DEFAULT_THEME_SETTINGS);
  });

  it("keeps valid stored values", () => {
    expect(parseThemeSettings({ mode: "light", appColor: "teal" })).toEqual({ mode: "light", appColor: "teal" });
  });

  it("replaces only the invalid fields", () => {
    expect(parseThemeSettings({ mode: "sepia", appColor: "teal" })).toEqual({ mode: "dark", appColor: "teal" });
    expect(parseThemeSettings({ mode: "light" })).toEqual({ mode: "light", appColor: "purple" });
  });
});

describe("buildThemeColors", () => {
  it("keeps the original look for dark purple", () => {
    const colors = buildThemeColors("dark", "purple");
    expect(colors.gradient).toEqual([ PURPLE[700], PURPLE.violet800 ]);
    expect(colors.chrome).toBe(PURPLE.violet800);
    expect(colors.text).toBe("#ffffff");
    expect(colors.statusBar).toBe("light");
  });

  it("uses a teal gradient with white text for dark teal", () => {
    const colors = buildThemeColors("dark", "teal");
    expect(colors.gradient).toEqual([ TEAL[700], TEAL.cyan800 ]);
    expect(colors.text).toBe("#ffffff");
  });

  it("flips to the solid app color for text in light mode", () => {
    const purple = buildThemeColors("light", "purple");
    expect(purple.isDark).toBe(false);
    expect(purple.text).toBe(PURPLE[800]);
    expect(purple.onText).toBe("#ffffff");
    expect(purple.statusBar).toBe("dark");

    expect(buildThemeColors("light", "teal").text).toBe(TEAL[800]);
  });
});
