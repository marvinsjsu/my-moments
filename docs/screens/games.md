# Games

The Games tab opens a hub with three ad-free games: Tic-Tac-Toe, Connect Four and Mad Libs. All three are pass-and-play on one device. Tic-Tac-Toe and Connect Four record each result to a shared match history.

## Files

| Role | File |
| --- | --- |
| Hub route / screen | `app/(tabs)/games.tsx` → `screens/GamesScreen.tsx` |
| Games stack | `app/games/_layout.tsx`: a `Stack` wrapped in `GamesProvider` |
| Tic-Tac-Toe | `app/games/tic-tac-toe/_layout.tsx` (drawer), `app/games/tic-tac-toe/index.tsx`, `app/games/tic-tac-toe/match-history.tsx` → `screens/games/TicTacToeScreen.tsx` |
| Connect Four | `app/games/connect-four.tsx` → `screens/games/ConnectFourScreen.tsx` |
| Mad Libs | `app/games/mad-libs.tsx` → `screens/games/MadLibsScreen.tsx`, templates in `constants/madLibs.ts` |
| Match history | `app/games/match-history.tsx` → `screens/games/MatchHistoryScreen.tsx` |
| Rules | `utils/games.ts`: win checks, drop row, celebration text, history grouping |
| State / storage | `context/GamesContext.tsx`, `storage/games.ts` |
| Shared UI | `components/buttons/HistoryButton.tsx`, `components/buttons/ResetButton.tsx`, `components/styled/AnimatedWinner.tsx`, `hooks/useWinningPop.ts`, `components/styled/Accordion.tsx` |
| Tests | `__tests__/utils/games.test.ts`, `__tests__/context/GamesContext.test.tsx` |

## Navigation

```
(tabs)/games  ── hub: three icon links
app/games/ (Stack, GamesProvider)
├── tic-tac-toe/  (Drawer, own header; Stack header hidden)
│   ├── index           "game"
│   └── match-history   "game history"
├── connect-four
├── mad-libs
└── match-history?game=connect-four
```

- **Shared history:** `GamesProvider` sits in the games stack layout, so every game shares one match history.
- **Tic-Tac-Toe** has its own drawer, with entries for the game and for its history. Its header has a back chevron (`router.dismissTo("/games")`) next to the drawer toggle.
- **Connect Four** opens its history as a stack route: `HistoryButton` pushes `/games/match-history?game=connect-four`.

## Tic-Tac-Toe

- **Board:** 9 cells, and `x` always moves first.
- **Moves:** tapping an empty cell places the current mark and switches player. `getTicTacToeWinner` checks the 8 lines.
- **Saving the result:** `addMatch("tic-tac-toe", winner | null)` runs once, on the move that ends the game.
- **Winning:** the winning cells get a highlight and a staggered pop (`useWinningPop`). The banner shows `AnimatedWinner`, a random phrase and emoji that springs in after 400ms. A draw shows "no winner 😔".
- **Restart:** the button is enabled only after the game is over.

## Connect Four

- **Board:** 6×7, and `red` always moves first.
- **Moves:** tapping anywhere in a column drops a chip into the lowest empty row (`getDropRow`). Nothing happens if the column is full.
- **Winning:** `getConnectFourWinner` scans 4 directions from every chip. A draw means the top row is full.
- **Otherwise like Tic-Tac-Toe:** same result saving, winning pop (scale 1.15 so chips don't overlap), `AnimatedWinner` and restart rule.

## Mad Libs

- **Picking a story:** one of the templates in `constants/madLibs.ts` ("The Waiting Room", "A Day at the Zoo", "Super Hero Origin").
- **Blanks:** `parseStory` splits the story into text and blank parts. Each blank becomes a labelled input.
- **Reading:** "read the story" is enabled once every blank has text, and shows the story with your answers in bold.
- **New story:** always picks a different template and clears the answers.
- **No saving:** nothing is stored, and Mad Libs isn't a `GameType`.

## Match history

- **Data:** stored under `match-history` as `Match[] = { id, game, winner, date (ISO) }`. `winner` is `"x"`, `"o"`, `"red"`, `"yellow"`, or `null` for a draw.
- **Saving:** `GamesContext` loads the history once, saves 300ms after a change (never before the load finishes), and exposes `addMatch` and `clearHistory(game)`.
- **Display:** `MatchHistoryScreen` takes the game from a prop (Tic-Tac-Toe drawer) or a `game` search param (stack route). Unknown values fall back to Tic-Tac-Toe.
  - `groupMatchesByDay` groups matches by locale date string, newest day first, oldest to newest within a day.
  - Each day is an `Accordion` section, e.g. "x won at 3:42 PM".
- **Clearing:** the trash button asks for confirmation, then deletes all matches for that game.

## Known issues and ideas

- [ ] **Two ways to reach history:** Tic-Tac-Toe uses a drawer and Connect Four uses a stack route. Pick one pattern, or give Connect Four a drawer too.
- [ ] **The same player always starts:** `x` and `red` move first every game. Consider alternating, or letting the loser start.
- [ ] **No mid-game restart:** the reset button is disabled until the game ends.
- [ ] **No drop animation in Connect Four:** chips appear in place instead of falling.
- [ ] **Board size is fixed at load:** it's computed from `Dimensions.get("window")` when the module loads. That's fine while the app is portrait-only (`app.json`), but it won't adapt to split view or rotation.
- [ ] **Match history grows forever:** it's never pruned.
- [ ] **Mad Libs has few stories and no saving:** only 3 templates, and answers are lost when you leave the screen.
- [ ] **The hub is plain:** three icons, with no header or descriptions.

## Changelog

- 2026-12-05: Doc created. Reflects PRs #29 (winner celebration) and #30 (Tic-Tac-Toe drawer and history).
