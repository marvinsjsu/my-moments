# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

My Moments: an Expo (SDK 48) / React Native 0.71 / TypeScript app, primarily targeting iOS. It offers CBT-style tools: daily journal (gratitude, affirmation, mood, sleep, reflection), workouts, a daily planner, and a Pomodoro-style focus timer.

## Commands

- `npm install` (npm is the package manager and `package-lock.json` is the lockfile; `yarn.lock` is stale and pending removal, do not update it)
- `npm start` / `expo start` — dev server; press `i` for the iOS simulator
- `npm run ios`, `npm run android`, `npm run web`
- `npm run lint` — ESLint (react-hooks rules, `no-console` except `warn`/`error`). Four `exhaustive-deps` warnings are known and intentionally unfixed.
- There is no test runner or build script configured. Type-check with `npx tsc --noEmit` (strict mode; the codebase has ~60 existing type errors, e.g. untyped `catch (error: Error)`, so compare against a baseline rather than expecting zero).
- EAS build profiles are in `eas.json`.

## Workflow

Features are tracked as Trello cards. `/implement-feature <card-id|url>` (in [.claude/skills/implement-feature/](.claude/skills/implement-feature/)) fetches a card, implements it on a `feature/<shortLink>-...` branch, and reports back to the card. It requires the `TRELLO_API_KEY` and `TRELLO_TOKEN` environment variables.

## Architecture

- **Entry**: [App.tsx](App.tsx) wraps the app in `SafeAreaProvider` → `SSRProvider` → `NativeBaseProvider` (custom theme from [theme/](theme/), LinearGradient registered as a dependency) → `Navigation`. Rendering is blocked until `useCachedResources` finishes loading fonts.
- **Navigation** ([navigation/index.tsx](navigation/index.tsx)): a native stack containing `Root` (a bottom-tab navigator: Journal, Home, Dailies, Focus) and `WorkoutDetail`. The light/dark React Navigation theme follows the system color scheme.
- **UI**: screens in [screens/](screens/) compose components from [components/](components/) (`styled/`, `modals/`, `forms/journal`, `forms/auth`, `buttons/`) built on NativeBase. Forms use `react-hook-form`.
- **Persistence**: all data is local, via AsyncStorage. [storage/index.ts](storage/index.ts) holds generic JSON helpers (`storeData`, `getData`, `containsKey`, `removeItem`); feature modules ([storage/focus.ts](storage/focus.ts), [storage/workout.ts](storage/workout.ts), [storage/journal.ts](storage/journal.ts)) build on them. Storage keys live in [constants/](constants/). Focus entries are stored as one object keyed by a per-day key (`FocusEntries-<date>`, via `utils/time.getDate`), so data is bucketed by day.
- **Hooks** ([hooks/](hooks/)): data hooks such as `useWorkouts` reload from storage whenever the screen gains focus (`useIsFocused`), so screens refresh after edits on other screens. `useCountdown` drives timers (ticks per second).
- **Seed data**: [data.json](data.json) holds sample workouts (slug, duration, difficulty, sequence of exercises/breaks). Shared types are in [types/data.ts](types/data.ts).
- **External**: the daily quote is fetched from the forismatic API (URL in [constants/api.ts](constants/api.ts)); weather uses `expo-location`.
