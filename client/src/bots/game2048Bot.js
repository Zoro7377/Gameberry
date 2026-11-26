/**
 * 2048 Bot
 * Easy: random legal move.
 * Medium: heuristic one-ply search.
 * Hard: heuristic search with a second-ply lookahead.
 *
 * Search works on plain value grids so the live engine state (including its
 * RNG and undo stack) is never mutated while evaluating candidate moves.
 */

const DIRS = ['left', 'down', 'right', 'up'];

function toValues(grid) {
  return grid.map((row) => row.map((tile) => tile?.value || 0));
}

function rotateClockwise(grid) {
  return grid[0].map((_, c) => grid.map((row) => row[c]).reverse());
}

function rotateCounterClockwise(grid) {
  return grid[grid.length - 1].map((_, c) => grid.map((row) => row[grid.length - 1 - c]));
}

function rotate180(grid) {
  return rotateClockwise(rotateClockwise(grid));
}

function slideRowLeft(row) {
  const tiles = row.filter((value) => value !== 0);
  const result = Array(row.length).fill(0);
  let write = 0;
  let gain = 0;

  for (let i = 0; i < tiles.length; i++) {
    if (i < tiles.length - 1 && tiles[i] === tiles[i + 1]) {
      const merged = tiles[i] * 2;
      result[write++] = merged;
      gain += merged;
      i++;
    } else {
      result[write++] = tiles[i];
    }
  }
  return { row: result, gain };
}

function simulateMove(grid, dir) {
  let oriented = toValues(grid);
  if (dir === 'up') oriented = rotateCounterClockwise(oriented);
  else if (dir === 'right') oriented = rotate180(oriented);
  else if (dir === 'down') oriented = rotateClockwise(oriented);

  let gain = 0;
  const slid = oriented.map((row) => {
    const result = slideRowLeft(row);
    gain += result.gain;
    return result.row;
  });

  let next = slid;
  if (dir === 'up') next = rotateClockwise(slid);
  else if (dir === 'right') next = rotate180(slid);
  else if (dir === 'down') next = rotateCounterClockwise(slid);

  const changed = next.some((row, r) => row.some((value, c) => value !== (toValues(grid)[r][c])));
  return changed ? { grid: next, gain } : null;
}

function countEmpty(grid) {
  let count = 0;
  for (const row of grid) for (const value of row) if (value === 0) count++;
  return count;
}

function maxTileInfo(grid) {
  let value = 0;
  let row = 0;
  let col = 0;
  grid.forEach((cells, r) => cells.forEach((cellValue, c) => {
    if (cellValue > value) {
      value = cellValue;
      row = r;
      col = c;
    }
  }));
  return { value, row, col };
}

// Penalty for the best orientation of each line: monotonic rows or columns score 0.
export function monotonicity(grid) {
  let rowPenalty = 0;
  let colPenalty = 0;
  for (let r = 0; r < grid.length; r++) {
    let inc = 0;
    let dec = 0;
    for (let c = 0; c < grid.length - 1; c++) {
      const diff = Math.log2(grid[r][c] || 2) - Math.log2(grid[r][c + 1] || 2);
      if (diff > 0) inc += diff;
      else dec -= diff;
    }
    rowPenalty += Math.min(inc, dec);
  }
  for (let c = 0; c < grid.length; c++) {
    let inc = 0;
    let dec = 0;
    for (let r = 0; r < grid.length - 1; r++) {
      const diff = Math.log2(grid[r][c] || 2) - Math.log2(grid[r + 1][c] || 2);
      if (diff > 0) inc += diff;
      else dec -= diff;
    }
    colPenalty += Math.min(inc, dec);
  }
  return Math.min(rowPenalty, colPenalty);
}

function smoothness(grid) {
  let penalty = 0;
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid.length; c++) {
      if (!grid[r][c]) continue;
      for (const [dr, dc] of [[0, 1], [1, 0]]) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= grid.length || nc >= grid.length || !grid[nr][nc]) continue;
        penalty += Math.abs(Math.log2(grid[r][c]) - Math.log2(grid[nr][nc]));
      }
    }
  }
  return penalty;
}

export function evaluateGrid(grid) {
  const values = Array.isArray(grid[0]) && typeof grid[0][0] === 'object'
    ? toValues(grid)
    : grid;
  const empty = countEmpty(values);
  const max = maxTileInfo(values);
  const cornerBonus = max.row === 3 && max.col === 0 ? max.value * 2 : 0;

  return (
    empty * 140 +
    cornerBonus +
    Math.log2(max.value || 2) * 45 -
    smoothness(values) * 12 -
    monotonicity(values) * 8
  );
}

function scoreMove(state, dir, lookahead = false) {
  const simulated = simulateMove(state.grid, dir);
  if (!simulated) return null;

  let score = evaluateGrid(simulated.grid) + simulated.gain * 2;
  if (lookahead) {
    const replies = DIRS
      .map((nextDir) => simulateMove(simulated.grid, nextDir))
      .filter(Boolean);
    if (replies.length) {
      score += 0.5 * Math.max(...replies.map((reply) => evaluateGrid(reply.grid)));
    } else {
      score -= 1000;
    }
  }
  return { type: 'move', dir, score };
}

export function getMove(state, difficulty = 'medium') {
  const candidates = DIRS
    .map((dir) => scoreMove(state, dir, difficulty === 'hard'))
    .filter(Boolean);

  if (candidates.length === 0) return null;
  if (difficulty === 'easy') {
    return { type: 'move', dir: candidates[Math.floor(Math.random() * candidates.length)].dir };
  }

  candidates.sort((a, b) => b.score - a.score);
  return { type: 'move', dir: candidates[0].dir };
}
