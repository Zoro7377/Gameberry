import { describe, it, expect, beforeEach } from 'vitest';

import { createSeries, recordRound, nextGame } from '../series.js';
import * as ticTacToe from '../../engines/ticTacToe.js';
import * as connectFour from '../../engines/connectFour.js';
import * as memory from '../../engines/memory.js';
import * as speedSudoku from '../../engines/speedSudoku.js';

const store = {};
globalThis.localStorage = {
  getItem: (k) => store[k] || null,
  setItem: (k, v) => { store[k] = String(v); },
  removeItem: (k) => { delete store[k]; },
  clear: () => { Object.keys(store).forEach((k) => delete store[k]); },
};

import { getPersonalBests, recordGameResult, getAllConfiguredGames } from '../personalBestStorage.js';

describe('Series queue immutability and draw replay', () => {
  it('does not mutate the queue stored in earlier series snapshots', () => {
    const games = ['tic-tac-toe', 'connect-four', 'memory'];
    const s0 = createSeries({ games, format: 3, seed: 7 });
    const first = nextGame(s0);
    expect(games).toContain(first);
    expect(s0.gameQueue.size).toBe(3);

    const s1 = recordRound(s0, { game: first, winner: 0, time: 10 });
    expect(s0.gameQueue.size).toBe(3);
    expect(s0.gameQueue.peek()).toBe(first);
    expect(s1.gameQueue.size).toBe(2);

    const second = nextGame(s1);
    const s2 = recordRound(s1, { game: second, winner: 1, time: 20 });
    expect(s1.gameQueue.size).toBe(2);
    expect(s2.gameQueue.size).toBe(1);
  });

  it('replays a draw on the same game with a swapped starting player', () => {
    const s0 = createSeries({ games: ['tic-tac-toe'], format: 3, seed: 7 });
    const s1 = recordRound(s0, { game: 'tic-tac-toe', winner: 'draw', time: 10 });
    expect(s1.complete).toBe(false);
    expect(s1.drawRetries).toBe(1);
    expect(s1.startingPlayer).toBe(1);
    expect(nextGame(s1)).toBe('tic-tac-toe');
    expect(s1.results[0].type).toBe('draw-replay');
    // The original snapshot is untouched.
    expect(s0.drawRetries).toBe(0);
    expect(s0.startingPlayer).toBe(0);
  });
});

describe('Engines honour startingPlayer and timeout', () => {
  it('starts turn-based engines with the requested player', () => {
    expect(ticTacToe.create(1, { startingPlayer: 1 }).currentPlayer).toBe(1);
    expect(connectFour.create(1, { startingPlayer: 1 }).currentPlayer).toBe(1);
    expect(memory.create(1, { startingPlayer: 1 }).currentPlayer).toBe(1);
    expect(ticTacToe.create(1).currentPlayer).toBe(0);
  });

  it('ends a Speed Sudoku round with DNF on timeout', () => {
    const state = speedSudoku.create(1, { size: 4, timeLimitMs: 60000 });
    const result = speedSudoku.apply(state, { type: 'timeout' });
    const next = result.state || result;
    const status = speedSudoku.status(next);
    expect(status.phase).toBe('dnf');
    expect(status.winner).toBe('opponent');
  });

  it('keeps the winning player active when a winning move is redone', () => {
    const moves = [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2]];
    let state = ticTacToe.create(1);
    for (const [row, col] of moves) {
      const result = ticTacToe.apply(state, { type: 'move', row, col });
      state = result.state || result;
    }
    expect(ticTacToe.status(state).phase).toBe('won');

    const undone = ticTacToe.apply(state, { type: 'undo' });
    state = undone.state || undone;
    expect(ticTacToe.status(state).phase).toBe('playing');

    const redone = ticTacToe.apply(state, { type: 'redo' });
    state = redone.state || redone;
    const status = ticTacToe.status(state);
    expect(status.phase).toBe('won');
    expect(status.winner).toBe(0);
    expect(status.currentPlayer).toBe(status.winner);
  });
});

describe('Personal best registry keys', () => {
  beforeEach(() => globalThis.localStorage.clear());

  it('uses the memory registry id for Memory Card Flip', () => {
    expect(getAllConfiguredGames()['memory']).toBeDefined();
    recordGameResult({ gameId: 'memory', gameName: 'Memory Card Flip', timeMs: 5000, won: true });
    expect(getPersonalBests().memory.bestValue).toBe(5000);

    // An incomplete attempt must not overwrite a valid clear time.
    recordGameResult({ gameId: 'memory', gameName: 'Memory Card Flip', timeMs: 3000, won: false });
    expect(getPersonalBests().memory.bestValue).toBe(5000);
  });
});
