# My Moments — Product Requirements

Last updated: 2026-12-06

## Vision

My Moments is a private iPhone app for a few minutes of daily gratitude, journaling and focused work. Its guided daily flow replaces the blank page, and its Pomodoro timer replaces the separate timer app, so the habit takes one app and little willpower.

## Users

Three personas, drafted from the features built so far; they still need checking against real users.

| Persona | Situation | Needs |
| --- | --- | --- |
| **Maya, 34, product manager** | Wants a morning reflection habit but stalls on a blank journal page; has 5 minutes before her first meeting. | Short guided prompts, one step at a time. A daily quote to start. Done in under 3 minutes. |
| **Dev, 27, grad student** | Studies in Pomodoro blocks and keeps a list of tasks for each session. Loses time restarting timers and skips breaks. | Queue several tasks and have the timer run them in order. Breaks that start on their own, with a longer one every few rounds. |
| **Rosa, 52, long-time journaler** | Has journaled for years and rereads old entries. Distrusts apps that upload her private writing. | Entries stay on her phone. Past days easy to browse by date. Willing to pay to keep her full history. |

## Features

All five Must-Haves are built. The next work is the Should-Haves, led by sentiment analysis and plan-based retention.

| Priority | Feature | What it does | Status |
| --- | --- | --- | --- |
| Must | Daily gratitude flow | Swipe through the day's quote, three gratitudes, what would make today great, and an affirmation. Ends with a celebration. | Built |
| Must | Journal | Last night's sleep times, a daily entry, and a calendar of past days with each day's details. | Built |
| Must | Focus timer | Queue focus items and run them in order (25, 20 or 15 min). A 5-minute break follows each one, or 30 minutes after every 3rd. A daily focus log. | Built |
| Must | Private, on-device storage | Every entry stays on the phone; no account needed. | Built |
| Must | Appearance settings | Dark or light mode; purple or teal app color. | Built |
| Should | Daily sentiment analysis | A mood reading of each day's moments, shown on the day and as a trend. | [Idea card](https://trello.com/c/3ZIdiKl7) |
| Should | Plan-based retention | Free users keep 30 days of moments; subscribers keep everything. Older entries are hidden, not deleted. | [Idea card](https://trello.com/c/dij2hNEr) |
| Should | Timer alerts in the background | A notification when a focus or break timer ends while the phone is locked. | Known gap |
| Should | Focus history beyond today | Browse the focus log for past days. | Known gap |
| Nice | Share to the community app | Share one journal entry to the my-moments community app (not yet built). | [Idea card](https://trello.com/c/Y1uFtJmL) |
| Nice | Games | Tic-Tac-Toe, Connect Four and Mad Libs, with match history. | Built |
| Nice | More celebrations and durations | A random GIF from a set after each timer; custom focus lengths. | Known gap |

## Constraints

My Moments is an iPhone app with no server: everything a user writes stays on their device.

### Hard limits

- **No backend or accounts.** Data lives only in on-device storage (AsyncStorage). Subscriptions and sharing will need a server and accounts first.
- **Existing data must keep loading.** Saved entries use fixed storage keys (gratitude and journal under `thoughts-data`). A change to stored data needs a migration, never a new key that strands old entries.
- **Daily quote terms.** Quotes come from ZenQuotes' free tier, which requires showing its credit under the quote.

### Technology choices

- Expo SDK 58, React Native 0.88 and TypeScript (strict), built with EAS.
- Expo Router for screens and tabs; plain React Native components and `StyleSheet`, no UI kit.
- Colors come only from the user's theme setting, never from the phone's light or dark mode.

### Non-goals

- Workouts, a day planner, and standalone mood forms. These were removed from the app.
- Social features inside this app. Sharing goes to the separate community app.
- Android and web releases. They build but aren't tested targets.

## Design standards

Every screen sits on a soft gradient in the user's app color: calm, one task at a time, with small celebrations.

### Colors

The user picks the mode and the app color in Settings.

| Mode | Purple | Teal | Text |
| --- | --- | --- | --- |
| Dark | Gradient #7E22CE to #5B21B6 | Gradient #0F766E to #155E75 | White |
| Light | Gradient #FAF5FF to #EDE9FE | Gradient #F0FDFA to #CCFBF1 | Solid app color: #6B21A8 (purple), #115E59 (teal) |

Secondary text, placeholders and input lines use the text color at 50% opacity. Celebrations add a bright confetti set (yellow, green, pink, sky blue, orange). The app never uses the phone's system colors.

### Typography

- Source Sans Pro, regular and bold; Source Sans 3 bold italic for emphasis.
- Step headings 24–30 pt bold; body 18–20 pt; timers 64 pt bold with tabular figures so digits don't jump.
- Text is centered on the flow screens.

### Texture

- A two-color gradient behind every screen; no cards, borders or drop shadows.
- Round, outlined buttons; selected states fill with the text color.
- A thin progress ring for timers.

### Atmosphere

- Calm and unhurried: one prompt per screen, moved through with vertical swipes and a faint swipe hint.
- Moments of delight at the finish: confetti, a GIF or meme, a pulse of the timer ring.
- Warm, plain wording that addresses the user ("I am focusing on ...").

## Success criteria

A release is done when every row below holds. Usage goals are added once the app can measure them.

| Area | Done when | How it's checked |
| --- | --- | --- |
| Daily flow | A new user finishes all four gratitude steps in 3 minutes or less, and the entry shows in the Journal calendar that day. | Timed run on an iPhone |
| Focus timer | A 25-minute timer ends within 1 second of the real time, including time locked or in the background. Breaks are 5 minutes, and 30 after every 3rd timer. | Unit tests plus a timed run on a device |
| Focus log | Every finished focus item appears in that day's history, once. | Manual test steps |
| Data safety | After an app update, 100% of entries saved by the previous version still load. | Install over the previous build with seeded data |
| Theming | Every screen reads correctly in all 4 combinations: dark or light, purple or teal. | Manual check of each screen |
| Code quality | Jest passes; lint has 0 errors; no new type errors; the screen's doc is updated. | `npm test`, `npm run lint`, `npm run typecheck` |
| Delivery | Each feature ships from a Trello card with acceptance criteria, ends in review with test steps, and merges through a PR. | Card and PR history |

**Open question:** the app has no analytics, so habit goals such as "active 4 or more days a week" can't be measured yet. Measuring them needs an opt-in, privacy-safe analytics choice.
