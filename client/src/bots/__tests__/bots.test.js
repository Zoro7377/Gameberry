import { describe, it, expect } from 'vitest';

import * as game2048Bot from '../game2048Bot.js';
import * as memoryBot from '../memoryBot.js';
import * as connectFourBot from '../connectFourBot.js';
import * as ticTacToeBot from '../ticTacToeBot.js';
import * as sudokuBot from '../sudokuBot.js';

import * as game2048 from '../../engines/game2048.js';
import * as connectFour from '../../engines/connectFour.js';
import * as ticTacToe from '../../engines/ticTacToe.js';
import * as sudoku from '../../engines/sudoku.js';
import * as speedSudoku from '../../engines/speedSudoku.js';

const values = (grid) => grid.map((row) => row.map((tile) => tile?.value ?? 0));

describe('2048 bot', () => {
  it('never returns a move that leaves the board unchanged', () => {
    for (let seed = 1; seed <= 25; seed++) {
      const state = game2048.create(seed);
      const move = game2048Bot.getMove(state, 'hard');
      expect(move).toBeTruthy();
      expect(['left', 'down', 'right', 'up']).toContain(move.dir);

      const before = values(state.grid);
      game2048.apply(state, move);
      expect(values(state.grid)).not.toEqual(before);
    }
  });

  it('uses a positional evaluation rather than a hardcoded direction', () => {
    const state = game2048.create(11);
    expect(Number.isFinite(game2048Bot.evaluateGrid(state.grid))).toBe(true);

    const moves = new Set();
    for (let seed = 1; seed <= 40; seed++) {
      moves.add(game2048Bot.getMove(game2048.create(seed), 'medium').dir);
    }
    expect(moves.size).toBeGreaterThan(1);
  });

  it('scores monotonic columns as zero even when rows zig-zag', () => {
    const monotonicColumns = [[8, 2, 4], [1, 4, 2]];
    const nonMonotonic = [[8, 2, 4], [1, 4, 2], [4, 1, 8]];
    expect(game2048Bot.monotonicity(monotonicColumns)).toBe(0);
    expect(game2048Bot.monotonicity(nonMonotonic)).toBeGreaterThan(0);
  });
});

describe('Memory bot LRU cache', () => {
  it('keeps one list node per face and evicts by recency', () => {
    const memory = memoryBot.createBotMemory('easy'); // capacity 4
    memory.set('a', 0);
    memory.set('a', 1);
    expect(memory.map.size).toBe(1);
    expect(memory.list.size).toBe(1);
    expect(memory.nodeMap.size).toBe(1);

    for (const face of ['b', 'c', 'd', 'e']) memory.set(face, 2);
    expect(memory.map.size).toBe(4);
    expect(memory.list.size).toBe(4);
    expect(memory.nodeMap.size).toBe(4);
    // 'a' was the least recently used and must be gone.
    expect(memory.get('a')).toBeNull();

    memory.set('f', 3);
    expect(memory.map.has('b')).toBe(false);
    expect(memory.map.has('f')).toBe(true);
  });

  it('moves a hit to the front of the recency list', () => {
    const memory = memoryBot.createBotMemory('medium');
    memory.set('a', 0);
    memory.set('b', 1);
    expect(memory.get('a')).toEqual([0]);
    expect(memory.list.head.value).toBe('a');
  });
});

describe('Connect Four bot', () => {
  it('takes the immediate win even when the opponent also threatens one', () => {
    const state = connectFour.create(7, { startingPlayer: 0 });
    for (let i = 0; i < 3; i++) state.columns[0].push(0);
    for (let i = 0; i < 3; i++) state.columns[1].push(1);

    expect(connectFourBot.getMove(state, 'hard').col).toBe(0);
  });
});

describe('Tic-Tac-Toe bot', () => {
  const LINES = [
    [[0, 0], [0, 1], [0, 2]], [[1, 0], [1, 1], [1, 2]], [[2, 0], [2, 1], [2, 2]],
    [[0, 0], [1, 0], [2, 0]], [[0, 1], [1, 1], [2, 1]], [[0, 2], [1, 2], [2, 2]],
    [[0, 0], [1, 1], [2, 2]], [[0, 2], [1, 1], [2, 0]],
  ];
  const hasLine = (board, player) => LINES.some((line) => line.every(([r, c]) => board[r][c] === player));

  it('hard difficulty never hands the opponent an immediate win', () => {
    const state = ticTacToe.create(3, { startingPlayer: 0 });
    const move = ticTacToeBot.getMove(state, 'hard');
    state.board[move.row][move.col] = 0;

    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        if (state.board[row][col] !== null) continue;
        state.board[row][col] = 1;
        const opponentWins = hasLine(state.board, 1);
        state.board[row][col] = null;
        expect(opponentWins).toBe(false);
      }
    }
  });
});

describe('Sudoku ghost bots', () => {
  it('corrects a wrong non-given cell instead of skipping it', () => {
    const state = sudoku.create(5);
    let target = null;
    for (let r = 0; r < 9 && !target; r++) {
      for (let c = 0; c < 9; c++) {
        if (!state.given[r][c]) {
          target = { row: r, col: c };
          break;
        }
      }
    }
    expect(target).toBeTruthy();

    const correct = state.solution[target.row][target.col];
    state.board[target.row][target.col] = (correct % 9) + 1;

    const move = sudokuBot.getMove(state, 'hard');
    expect(move.row).toBe(target.row);
    expect(move.col).toBe(target.col);
    expect(move.val).toBe(correct);
    expect(move.delayMs).toBe(sudokuBot.PACE_MS.hard);
  });

  it('supports 6x6 Speed Sudoku boards', () => {
    const state = speedSudoku.create(9, { size: 6, timeLimitMs: 60000 });
    expect(state.board).toHaveLength(6);
    expect(state.board[0]).toHaveLength(6);

    const move = sudokuBot.getMove(state, 'hard');
    expect(move).toBeTruthy();
    expect(move.val).toBeGreaterThanOrEqual(1);
    expect(move.val).toBeLessThanOrEqual(6);
  });
});
