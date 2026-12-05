# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

My Moments: an Expo (SDK 58) / React Native 0.88 / TypeScript app, primarily targeting iOS. It offers a daily journal (quote, gratitude, journal entry) and a Pomodoro-style focus timer. The app is being aligned with the sibling MyMoment project (Thoughts, Focus, Games, About); workouts, the planner, mood/sleep/affirmation forms, auth and settings have been removed.

## Commands

- `npm install` (npm is the package manager; `package-lock.json` is the only lockfile)
- `npm start` / `expo start` — dev server; press `i` for the iOS simulator
- `npm run ios`, `npm run android`, `npm run web`
- `npm test` (or `npx jest`) — Jest via `jest-expo`, non-interactive. Tests live in [__tests__/](__tests__/) and cover pure logic: date keys and time formatting (`utils/time`), game rules (`utils/games`), `useCountdown`, and the `GamesContext` persistence guard. The `@/` alias works in tests. Pass `--watch` yourself for watch mode.
- `npm run lint` — ESLint 9 flat config ([eslint.config.js](eslint.config.js), built on `eslint-config-expo`, plus `no-console` except `warn`/`error`). It passes with 0 errors; existing warnings (unused imports, `exhaustive-deps`, `react-hooks/purity`) are known and intentionally unfixed.
- `npm run typecheck` (`npx tsc --noEmit`) — strict mode; the codebase has a few existing type errors (7 at last count, e.g. untyped `catch (error: Error)`), so compare against a baseline rather than expecting zero. There is no build script.
- A `PostToolUse` hook ([.claude/settings.json](.claude/settings.json), [.claude/hooks/check-edited-file.sh](.claude/hooks/check-edited-file.sh)) lints each edited `.ts`/`.tsx` file and reports `tsc` errors located in it. It needs `jq`.
- EAS build profiles are in `eas.json`.

## Workflow

Features are tracked as Trello cards. `/implement-feature <card-id|url>` (in [.claude/skills/implement-feature/](.claude/skills/implement-feature/)) fetches a card, implements it on a `feature/<shortLink>-...` branch, and reports back to the card. It requires the `TRELLO_API_KEY` and `TRELLO_TOKEN` environment variables.

## Architecture

- **Entry**: `package.json` `main` is `expo-router/entry`. The root layout [app/_layout.tsx](app/_layout.tsx) wraps the app in `GestureHandlerRootView` → `ThemeProvider` → a `Stack`. Rendering is blocked until `useCachedResources` finishes loading fonts.
- **Navigation** (Expo Router, file-based, typed routes on; React Navigation comes bundled with `expo-router`, so there are no direct `@react-navigation/*` dependencies): [app/(tabs)/_layout.tsx](app/(tabs)/_layout.tsx) is a bottom-tab layout (`expo-router/js-tabs`) with Thoughts (`index`), Focus (`focus/`), Games and About. Route files stay thin and re-export screens from [screens/](screens/) (`export { default } from "@/screens/..."`); Games and About are placeholders. The light/dark theme follows the system color scheme (only an explicit "light" gets the light theme). Use the `@/` alias (maps to the project root) for cross-folder imports in new code.
- **UI**: screens in [screens/](screens/) compose components from [components/](components/) (`styled/`, `modals/`, `forms/journal`, `buttons/`) built with plain React Native (`StyleSheet`). Colors live in [constants/styles.ts](constants/styles.ts): the light/dark palettes behind `useThemeColors`, the `PRIMARY_GRAY`/`PRIMARY_YELLOW` constants shared with the MyMoment app, and the `PURPLE` palette used by the Focus UI. Forms use `react-hook-form`.
- **Persistence**: all data is local, via AsyncStorage. [storage/index.ts](storage/index.ts) holds generic JSON helpers (`storeData`, `getData`, `containsKey`, `removeItem`); feature modules ([storage/focus.ts](storage/focus.ts), [storage/journal.ts](storage/journal.ts)) build on them. Data left behind by removed features (e.g. the `workout-data` key) is intentionally not deleted from devices. Storage keys live in [constants/](constants/). Focus entries are stored as one object keyed by a per-day key (`FocusEntries-<date>`, via `utils/time.getDate`), so data is bucketed by day.
- **Hooks** ([hooks/](hooks/)): `useCountdown` drives timers (ticks per second); `useCachedResources` loads fonts and runs startup migrations.
- **Types**: shared types are in [types/data.ts](types/data.ts).
- **External**: the daily quote is fetched from the forismatic API (URL in [constants/api.ts](constants/api.ts)); weather uses `expo-location`.
