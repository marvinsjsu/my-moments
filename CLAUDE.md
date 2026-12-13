# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

My Moments: an Expo (SDK 58) / React Native 0.88 / TypeScript app, primarily targeting iOS. It offers a daily gratitude flow (quote, gratitude, what would make today great, affirmation), a journal with a calendar of past days, and a Pomodoro-style focus timer. The app is being aligned with the sibling MyMoment project (Gratitude, Journal, Focus, Games, Settings); workouts, the planner, mood/sleep forms and the old auth have been removed. Settings holds appearance (dark/light mode, app color) and the About page.

Product planning lives in [planning/](planning/): [planning/PRD.md](planning/PRD.md) has the vision, personas, prioritized features, constraints, design standards and success criteria. Check new work against it, and update it in the same branch when a feature changes priority or status.

## Commands

- `npm install` (npm is the package manager; `package-lock.json` is the only lockfile)
- `npm start` / `expo start` — dev server; press `i` for the iOS simulator
- `npm run ios`, `npm run android`, `npm run web`
- `npm test` (or `npx jest`) — Jest via `jest-expo`, non-interactive. Tests live in [__tests__/](__tests__/) and cover pure logic: date keys and time formatting (`utils/time`), game rules (`utils/games`), Pomodoro break rules (`utils/focus`), theme settings and palettes (`utils/theme`, `buildThemeColors`), daily-entry step logic (`utils/dailyEntries`), `useCountdown`, and the `GamesContext` and `DailyEntriesContext` persistence guards. The `@/` alias works in tests. Pass `--watch` yourself for watch mode.
- `npm run lint` — ESLint 9 flat config ([eslint.config.js](eslint.config.js), built on `eslint-config-expo`, plus `no-console` except `warn`/`error`). It passes with 0 errors; existing warnings (unused imports, `exhaustive-deps`, `react-hooks/purity`) are known and intentionally unfixed.
- `npm run typecheck` (`npx tsc --noEmit`) — strict mode; the codebase has a few existing type errors (7 at last count, e.g. untyped `catch (error: Error)`), so compare against a baseline rather than expecting zero. There is no build script.
- A `PostToolUse` hook ([.claude/settings.json](.claude/settings.json), [.claude/hooks/check-edited-file.sh](.claude/hooks/check-edited-file.sh)) lints each edited `.ts`/`.tsx` file and reports `tsc` errors located in it. It needs `jq`.
- EAS build profiles are in `eas.json`.

## Workflow

Features are tracked as Trello cards. `/implement-feature <card-id|url>` (in [.claude/skills/implement-feature/](.claude/skills/implement-feature/)) fetches a card, implements it on a `feature/<shortLink>-...` branch, and reports back to the card. It requires the `TRELLO_API_KEY` and `TRELLO_TOKEN` environment variables.

## Architecture

Per-screen walkthroughs (how each tab works, plus known issues and ideas) live in [docs/screens/](docs/screens/). Read the relevant one before changing a screen, and update it in the same branch when behavior changes.

- **Entry**: `package.json` `main` is `expo-router/entry`. The root layout [app/_layout.tsx](app/_layout.tsx) wraps the app in `GestureHandlerRootView` → `ThemeProvider` → a `Stack`. Rendering is blocked until `useCachedResources` finishes loading fonts.
- **Navigation** (Expo Router, file-based, typed routes on; React Navigation comes bundled with `expo-router`, so there are no direct `@react-navigation/*` dependencies): [app/(tabs)/_layout.tsx](app/(tabs)/_layout.tsx) is a bottom-tab layout (`expo-router/js-tabs`) with Gratitude (`index`), Journal, Focus (`focus/`), Games and Settings. Gratitude and Journal share one `DailyEntriesProvider` (in the tabs layout) and the swipe-driven `components/styled/SwipeFlow`. Route files stay thin and re-export screens from [screens/](screens/) (`export { default } from "@/screens/..."`); Games is a hub that pushes into a separate `app/games/` stack (Tic-Tac-Toe, Connect Four, Mad Libs, match history), and Settings pushes into a separate `app/settings/` stack for the static About page. The app ignores the system color scheme (`app.json` `userInterfaceStyle: "dark"`); the root layout builds the navigation theme (header and tab-bar colors) from the user's chosen theme. Use the `@/` alias (maps to the project root) for cross-folder imports in new code.
- **UI**: screens in [screens/](screens/) compose components from [components/](components/) (`styled/`, `modals/`, `forms/journal`, `buttons/`) built with plain React Native (`StyleSheet`). Colors are chosen at runtime: the user picks dark or light mode and an app color (purple or teal) in Settings, and [constants/styles.ts](constants/styles.ts) `buildThemeColors` turns that into a `ThemeColors` palette. Never import fixed colors for themed UI: read `colors` from `useAppTheme()` and build stylesheets with a module-level `makeStyles = (colors: ThemeColors) => StyleSheet.create(...)` passed to `useThemedStyles` (both in [context/ThemeContext.tsx](context/ThemeContext.tsx)). Every screen renders inside [GradientBackground](components/styled/GradientBackground.tsx). Dark mode is the app color as a gradient with white text; light mode is a pale tint with text in the solid app color. This deliberately departs from MyMoment's flat dark gray + yellow. Don't add `useColorScheme`-based colors; the theme comes from the user's setting. Forms use `react-hook-form`.
- **Persistence**: all data is local, via AsyncStorage. [storage/index.ts](storage/index.ts) holds generic JSON helpers (`storeData`, `getData`, `containsKey`, `removeItem`); feature modules ([storage/focus.ts](storage/focus.ts), [storage/journal.ts](storage/journal.ts), [storage/dailyEntries.ts](storage/dailyEntries.ts)) build on them. Gratitude/Journal entries live under the key `thoughts-data` (named before the Thoughts → Gratitude rename; keep it so existing data loads). Data left behind by removed features (e.g. the `workout-data` key) is intentionally not deleted from devices. Storage keys live in [constants/](constants/). The theme choice is stored under `theme-settings` ([storage/settings.ts](storage/settings.ts)). Focus entries are stored as one object keyed by a per-day key (`focus-entries-<date>` inside the `focus-data` object, via `utils/time.getDate`), so data is bucketed by day.
- **Hooks** ([hooks/](hooks/)): `useCountdown` drives timers (ticks per second); `useCachedResources` loads fonts and runs startup migrations.
- **Types**: shared types are in [types/data.ts](types/data.ts).
- **External**: the daily quote is fetched from ZenQuotes' quote of the day (URL in [constants/api.ts](constants/api.ts); its free tier requires the credit shown under the quote); weather uses `expo-location`.
