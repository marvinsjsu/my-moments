# About

A static page: a dedication followed by three expandable sections explaining why the app has Gratitude and Journal, Focus and Games.

## Files

| Role | File |
| --- | --- |
| Route | `app/(tabs)/about.tsx` (re-exports the screen) |
| Screen | `screens/AboutScreen.tsx`: the text lives in its `SECTIONS` array |
| Accordion | `components/styled/Accordion.tsx` (also used by the match history) |

## How it works

- **Layout:** `GradientBackground` → `SafeAreaView` → `ScrollView`, with the dedication line at the top and then an `Accordion`.
- **Accordion:** sections start collapsed, and any number can be open at once (a `Set` of open keys). Each title row has a chevron and `accessibilityState.expanded`.
- **Section text:** written as indented template literals. `Accordion` collapses runs of spaces and tabs into one space and trims the ends. Newlines are kept, so the text breaks where the source lines break.

## Known issues and ideas

- [ ] **Copy typos and wording:**
  - "Enzo art" should be "Ensō".
  - "when are fully focused" is missing "we".
  - "for the next following minutes" could be "for the next few minutes".
- [x] **Thoughts section is out of date:** retitled "Why the gratitude and journal sections?"; "our aspiration for the day" now matches the "What would make today great?" step (Trello lgSBQK7P).
- [ ] **Line breaks follow the source:** because newlines are kept, the text wraps mid-sentence wherever the source line ends, not at the screen edge. Either join lines within a paragraph and keep blank lines as paragraph breaks, or write each paragraph on a single line.
- [ ] **No app info:** there's no version number, contact or credits (e.g. forismatic for quotes). `expo-constants` can supply the version.

## Changelog

- 2026-12-05: Doc created.
- 2026-12-05: First section renamed for the Gratitude and Journal tabs (Trello lgSBQK7P).
