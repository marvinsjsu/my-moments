import { GameType, Match } from "@/types/data";

export type Cell = string | null;

const TIC_TAC_TOE_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 4, 8],
  [2, 4, 6],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
];

export function getTicTacToeWinner(
  cells: Cell[]
): { player: string, indices: number[] } | null {
  for (const indices of TIC_TAC_TOE_LINES) {
    const player = cells[indices[0]];

    if (player && indices.every((index) => cells[index] === player)) {
      return { player, indices };
    }
  }

  return null;
}

export const CONNECT_FOUR_ROWS = 6;
export const CONNECT_FOUR_COLS = 7;

export type ConnectFourBoard = Cell[][];

export const createConnectFourBoard = (): ConnectFourBoard =>
  Array.from({ length: CONNECT_FOUR_ROWS }, () =>
    new Array<Cell>(CONNECT_FOUR_COLS).fill(null)
  );

const CONNECT_FOUR_DIRECTIONS = [
  { row: 0, col: 1 },
  { row: 1, col: 0 },
  { row: 1, col: 1 },
  { row: 1, col: -1 },
];

export function getConnectFourWinner(
  board: ConnectFourBoard
): { player: string, positions: { row: number, col: number }[] } | null {
  for (let row = 0; row < CONNECT_FOUR_ROWS; row++) {
    for (let col = 0; col < CONNECT_FOUR_COLS; col++) {
      const player = board[row][col];
      if (!player) continue;

      for (const direction of CONNECT_FOUR_DIRECTIONS) {
        const positions = [{ row, col }];

        for (let step = 1; step < 4; step++) {
          const r = row + direction.row * step;
          const c = col + direction.col * step;

          if (
            r < 0 || r >= CONNECT_FOUR_ROWS ||
            c < 0 || c >= CONNECT_FOUR_COLS ||
            board[r][c] !== player
          ) {
            break;
          }
          positions.push({ row: r, col: c });
        }

        if (positions.length === 4) return { player, positions };
      }
    }
  }

  return null;
}

// Lowest empty row in a column, or -1 when the column is full.
export function getDropRow(board: ConnectFourBoard, column: number): number {
  for (let row = CONNECT_FOUR_ROWS - 1; row >= 0; row--) {
    if (board[row][column] === null) return row;
  }
  return -1;
}

const CELEBRATION_EMOJIS = ["🙌", "🎉", "🥳", "🎊", "👏", "🕺"];
const CELEBRATION_PHRASES = ["takes the win!", "gots it!", "gets it done!", "wins!"];

// Random winner phrase and emoji, as in MyMoment. `random` returns a number in [0, 1).
export function getCelebration(random: () => number = Math.random) {
  const pick = (items: string[]) =>
    items[Math.min(items.length - 1, Math.floor(random() * items.length))];

  return { phrase: pick(CELEBRATION_PHRASES), emoji: pick(CELEBRATION_EMOJIS) };
}

export function formatMatch(match: Match): string {
  const time = new Date(match.date).toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
  const result = match.winner ? `${match.winner} won` : "draw";

  return `${result} at ${time}`;
}

// Newest day first; matches within a day are listed oldest to newest.
export function groupMatchesByDay(history: Match[], game: GameType) {
  const days = new Map<string, Match[]>();

  history
    .filter((match) => match.game === game)
    .sort((a, b) => a.date.localeCompare(b.date))
    .forEach((match) => {
      const day = new Date(match.date).toLocaleDateString();
      days.set(day, [...(days.get(day) ?? []), match]);
    });

  return [...days.entries()]
    .reverse()
    .map(([day, matches]) => ({
      key: day,
      title: `${day} (${matches.length})`,
      content: matches.map(formatMatch).join("\n"),
    }));
}
