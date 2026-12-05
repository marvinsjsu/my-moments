# Screen walkthroughs

One document per tab. Each explains how the screen works today and lists known issues and ideas.

| Tab | Doc | Entry point |
| --- | --- | --- |
| Gratitude | [gratitude.md](gratitude.md) | `screens/GratitudeScreen.tsx` |
| Journal | [journal.md](journal.md) | `screens/JournalScreen.tsx` |
| Focus | [focus.md](focus.md) | `screens/FocusScreen.tsx` |
| Games | [games.md](games.md) | `screens/GamesScreen.tsx`, `screens/games/` |
| About | [about.md](about.md) | `screens/AboutScreen.tsx` |

## Keeping these up to date

- When a change alters how a screen behaves, update its doc in the same branch, so the PR shows the code and the doc together.
- Link to files, not line numbers. Line numbers go stale after the next edit.
- **Known issues and ideas** is a checklist. When an item becomes a Trello card, add the card link. When it ships, tick it and note the PR.
- Add a line to the doc's **Changelog** for each merged change to the screen.
