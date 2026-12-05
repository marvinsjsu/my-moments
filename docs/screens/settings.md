# Settings

The last tab, with a gear icon. It has two parts:

- **Appearance:** Dark/Light mode and the app color (Purple or Teal).
- **More:** an About row that opens the former About tab as its own page.

## Files

| Role | File |
| --- | --- |
| Tab route | `app/(tabs)/settings.tsx` (re-exports the screen) |
| Settings screen | `screens/SettingsScreen.tsx` |
| About route | `app/settings/about.tsx`, in the `app/settings/` stack (`_layout.tsx` sets the themed header) |
| About screen | `screens/AboutScreen.tsx`: the text lives in its `SECTIONS` array |
| Accordion | `components/styled/Accordion.tsx` (also used by the match history) |
| Theme | `context/ThemeContext.tsx`, `constants/styles.ts` (`buildThemeColors`), `utils/theme.ts`, `storage/settings.ts` |

## How it works

### Appearance

- **Choices:** `ThemeSettings` (`types/data.ts`) is `{ mode: "dark" | "light", appColor: "purple" | "teal" }`. The default is dark purple, the app's original look.
- **Palettes:** `buildThemeColors(mode, appColor)` returns a `ThemeColors` object. Dark mode is the app color as a gradient with white text (purple `#7e22ce → #5b21b6`, teal `#0f766e → #155e75`). Light mode flips it: a pale tint of the app color, with text, icons and borders in the solid app color (`#6b21a8` or `#115e59`). `onText` is the color for content drawn on a surface filled with the text color, such as the selected calendar day or the selected Focus preset.
- **Provider:** `AppThemeProvider` wraps the root layout. It reads the stored choice (key `theme-settings`, parsed by `utils/theme.parseThemeSettings`, so invalid values fall back to the defaults) and renders nothing until that finishes, so the default theme never flashes first. Each change is saved right away.
- **Using it in components:** read `colors` from `useAppTheme()`. Build stylesheets with a module-level `const makeStyles = (colors: ThemeColors) => StyleSheet.create({ ... })`, and get them inside the component with `const styles = useThemedStyles(makeStyles)`. `GradientBackground`, the `SansPro*Text` components, the tab bar, the stack headers and the navigation theme already follow the theme.
- **System appearance:** `app.json` still sets `userInterfaceStyle: "dark"`, so the keyboard and alerts stay dark. The Journal sleep-time picker follows the theme through `themeVariant`.
- **Not themed:** the Connect Four board stays blue with white slots in both modes, and the confetti keeps its fixed colors.

### About

- **Layout:** the Settings tab pushes `/settings/about`. The page has a header with a back button and the title "About". It shows `GradientBackground` → `SafeAreaView` (left, right and bottom edges, since the header covers the top) → `ScrollView`, with the dedication line at the top and then an `Accordion`. Like the games, it sits outside the tabs, so tab swipes don't apply.
- **Accordion:** sections start collapsed, and any number can be open at once (a `Set` of open keys). Each title row has a chevron and `accessibilityState.expanded`.
- **Section text:** written as indented template literals. `Accordion` collapses runs of spaces and tabs into one space and trims the ends. Newlines are kept, so the text breaks where the source lines break.

## Known issues and ideas

- [ ] **Login:** the card asked for Google sign-in, with our own backend to verify users and store app data. It was left out of XfhnUWlj because no backend exists yet. It needs its own card covering the backend, the Google OAuth client IDs and what data syncs.
- [ ] **Follow the system:** a third mode option, "System", could follow the device appearance with `useColorScheme` (it would need `userInterfaceStyle: "automatic"`).
- [ ] **Copy typos and wording:**
  - "Enzo art" should be "Ensō".
  - "when are fully focused" is missing "we".
  - "for the next following minutes" could be "for the next few minutes".
- [x] **Thoughts section is out of date:** retitled "Why the gratitude and journal sections?"; "our aspiration for the day" now matches the "What would make today great?" step (Trello lgSBQK7P).
- [ ] **Line breaks follow the source:** because newlines are kept, the text wraps mid-sentence wherever the source line ends, not at the screen edge. Either join lines within a paragraph and keep blank lines as paragraph breaks, or write each paragraph on a single line.
- [ ] **No app info:** there's no version number, contact or credits (e.g. ZenQuotes for quotes). `expo-constants` can supply the version.

## Changelog

- 2026-12-05: Doc created (as about.md).
- 2026-12-05: First section renamed for the Gratitude and Journal tabs (Trello lgSBQK7P).
- 2026-12-05: The About tab became Settings, with a gear icon, dark/light mode and a purple/teal app color. About moved to a page opened from Settings (Trello XfhnUWlj).
