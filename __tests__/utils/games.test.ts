import {
  CONNECT_FOUR_COLS,
  CONNECT_FOUR_ROWS,
  Cell,
  createConnectFourBoard,
  getConnectFourWinner,
  getCelebration,
  getDropRow,
  getTicTacToeWinner,
  groupMatchesByDay,
} from "@/utils/games";
import { Match } from "@/types/data";

describe("getTicTacToeWinner", () => {
  const empty = (): Cell[] => new Array<Cell>(9).fill(null);

  it("returns null for an empty board", () => {
    expect(getTicTacToeWinner(empty())).toBeNull();
  });

  it("detects rows, columns and diagonals", () => {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      [0, 4, 8], [2, 4, 6],
    ];

    lines.forEach((indices) => {
      const cells = empty();
      indices.forEach((i) => (cells[i] = "X"));
      expect(getTicTacToeWinner(cells)).toEqual({ player: "X", indices });
    });
  });

  it("returns null for a full board with no winner (draw)", () => {
    const cells: Cell[] = ["X", "O", "X", "X", "O", "O", "O", "X", "X"];
    expect(getTicTacToeWinner(cells)).toBeNull();
  });

  it("does not treat mixed lines as a win", () => {
    const cells = empty();
    cells[0] = "X";
    cells[1] = "O";
    cells[2] = "X";
    expect(getTicTacToeWinner(cells)).toBeNull();
  });
});

describe("Connect Four", () => {
  it("creates an empty 6x7 board", () => {
    const board = createConnectFourBoard();
    expect(board).toHaveLength(CONNECT_FOUR_ROWS);
    board.forEach((row) => {
      expect(row).toHaveLength(CONNECT_FOUR_COLS);
      expect(row.every((cell) => cell === null)).toBe(true);
    });
  });

  it("drops discs to the lowest empty row and reports full columns", () => {
    const board = createConnectFourBoard();
    expect(getDropRow(board, 3)).toBe(CONNECT_FOUR_ROWS - 1);

    board[CONNECT_FOUR_ROWS - 1][3] = "R";
    expect(getDropRow(board, 3)).toBe(CONNECT_FOUR_ROWS - 2);

    for (let row = 0; row < CONNECT_FOUR_ROWS; row++) board[row][3] = "R";
    expect(getDropRow(board, 3)).toBe(-1);
  });

  it("finds no winner on an empty board", () => {
    expect(getConnectFourWinner(createConnectFourBoard())).toBeNull();
  });

  it("detects horizontal, vertical and both diagonal wins", () => {
    const place = (cells: [number, number][]) => {
      const board = createConnectFourBoard();
      cells.forEach(([r, c]) => (board[r][c] = "Y"));
      return getConnectFourWinner(board);
    };

    expect(place([[5, 0], [5, 1], [5, 2], [5, 3]])?.player).toBe("Y");
    expect(place([[2, 6], [3, 6], [4, 6], [5, 6]])?.player).toBe("Y");
    expect(place([[2, 0], [3, 1], [4, 2], [5, 3]])?.player).toBe("Y");
    expect(place([[2, 6], [3, 5], [4, 4], [5, 3]])?.player).toBe("Y");
  });

  it("does not report three in a row", () => {
    const board = createConnectFourBoard();
    [0, 1, 2].forEach((c) => (board[5][c] = "R"));
    expect(getConnectFourWinner(board)).toBeNull();
  });

  it("does not wrap a line around the board edge", () => {
    const board = createConnectFourBoard();
    [4, 5, 6].forEach((c) => (board[4][c] = "R"));
    board[5][0] = "R";
    expect(getConnectFourWinner(board)).toBeNull();
  });
});

describe("getCelebration", () => {
  it("picks the first phrase and emoji when random returns 0", () => {
    expect(getCelebration(() => 0)).toEqual({ phrase: "takes the win!", emoji: "🙌" });
  });

  it("stays in range when random returns its maximum", () => {
    expect(getCelebration(() => 0.999999)).toEqual({ phrase: "wins!", emoji: "🕺" });
  });

  it("always returns a non-empty phrase and emoji", () => {
    for (let i = 0; i < 50; i++) {
      const { phrase, emoji } = getCelebration();
      expect(phrase.length).toBeGreaterThan(0);
      expect(emoji.length).toBeGreaterThan(0);
    }
  });
});

describe("groupMatchesByDay", () => {
  const match = (id: number, game: Match["game"], date: string): Match => ({
    id,
    game,
    winner: "X",
    date,
  });

  it("returns nothing when there is no history for the game", () => {
    const history = [match(1, "connect-four", "2026-06-09T10:00:00")];
    expect(groupMatchesByDay(history, "tic-tac-toe")).toEqual([]);
  });

  it("groups by day, newest day first, and filters by game", () => {
    const game = "tic-tac-toe";
    const other = "connect-four";
    const history = [
      match(1, game, "2026-06-08T10:00:00"),
      match(2, game, "2026-06-09T09:00:00"),
      match(3, other, "2026-06-09T09:30:00"),
      match(4, game, "2026-06-09T11:00:00"),
    ];

    const groups = groupMatchesByDay(history, game);
    expect(groups).toHaveLength(2);
    expect(groups[0].title).toMatch(/\(2\)$/);
    expect(groups[1].title).toMatch(/\(1\)$/);
    expect(groups[0].content.split("\n")).toHaveLength(2);
  });
});
