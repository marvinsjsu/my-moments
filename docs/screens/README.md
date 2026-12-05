# Screen walkthroughs

One document per tab. Each explains how the screen works today and lists known issues and ideas.

| Tab | Doc | Entry point |
| --- | --- | --- |
| Gratitude | [gratitude.md](gratitude.md) | `screens/GratitudeScreen.tsx` |
| Journal | [journal.md](journal.md) | `screens/JournalScreen.tsx` |
| Focus | [focus.md](focus.md) | `screens/FocusScreen.tsx` |
| Games | [games.md](games.md) | `screens/GamesScreen.tsx`, `screens/games/` |
| Settings (and About) | [settings.md](settings.md) | `screens/SettingsScreen.tsx`, `screens/AboutScreen.tsx` |

## Switching tabs by swiping

Every tab can be left with a horizontal swipe: left opens the next tab, right the previous one, wrapping around (swiping right on Gratitude opens Settings). The tabs layout (`app/(tabs)/_layout.tsx`) wraps each screen in `components/styled/TabSwipe.tsx` through `screenLayout`. Its pan claims a touch after 20px of sideways movement and gives it up after 20px of vertical movement, so the vertical `SwipeFlow` and scrolling keep working. A drag past 60px or a flick faster than 500px/s changes tab on release; `utils/tabs.getAdjacentTab` picks the tab from the navigator state's `routeNames`, which lists every tab in tab-bar order (`routes` only holds tabs visited so far). The tabs use the `shift` animation, so the new tab slides in whether it was swiped to or tapped. The `shift` direction follows tab order, so wrapping from Gratitude to Settings slides as if moving forward. Screens pushed outside the tabs (the games in `app/games/`, About in `app/settings/`) don't respond to these swipes. Added in Trello Rhpa4wLM.

## Keeping these up to date

- When a change alters how a screen behaves, update its doc in the same branch, so the PR shows the code and the doc together.
- Link to files, not line numbers. Line numbers go stale after the next edit.
- **Known issues and ideas** is a checklist. When an item becomes a Trello card, add the card link. When it ships, tick it and note the PR.
- Add a line to the doc's **Changelog** for each merged change to the screen.
