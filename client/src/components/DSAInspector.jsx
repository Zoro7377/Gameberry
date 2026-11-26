// client/src/components/DSAInspector.jsx — Interactive Game Engine & DSA Concept Inspector
// Explains the data structures, how they work during gameplay, and complexity (no interview questions)
import React, { useCallback, useEffect, useState } from 'react';
import { Icon } from './AppIcon.jsx';
import TicTacToeView from '../games/TicTacToeView.jsx';
import ConnectFourView from '../games/ConnectFourView.jsx';
import MemoryView from '../games/MemoryView.jsx';
import MinesweeperView from '../games/MinesweeperView.jsx';
import Game2048View from '../games/Game2048View.jsx';
import SpeedSudokuView from '../games/SpeedSudokuView.jsx';
import SudokuView from '../games/SudokuView.jsx';
import { GAME_REGISTRY } from '../engines/registry.js';

const LAB_VIEWS = {
  'tic-tac-toe': TicTacToeView,
  'connect-four': ConnectFourView,
  memory: MemoryView,
  minesweeper: MinesweeperView,
  '2048': Game2048View,
  'speed-sudoku': SpeedSudokuView,
  sudoku: SudokuView,
};

const GAME_DSA_GUIDE = {
  'tic-tac-toe': {
    name: 'Tic-Tac-Toe',
    primaryDSA: '2D 3×3 Array + Dual Stacks (undoStack / redoStack)',
    algorithm: 'Plain Minimax (no alpha-beta) + 8-Line Win Check',
    timeComplexity: 'Move: O(1) | Win Check: O(8) | Undo/Redo: O(1) | Bot Minimax: O(9!) worst case',
    spaceComplexity: 'O(1) board (9 cells) + O(m) stack space for m moves',
    concepts: [
      '2D Array Board (board[row][col])',
      'LIFO Stacks for Undo and Redo History',
      'Plain Minimax Decision Tree',
    ],
    howItWorks: [
      'Board Representation: The 3×3 board is a nested 2D array; a move at (row, col) writes directly to board[row][col] in O(1).',
      'Reversible History: Every move is pushed onto undoStack. Undo pops it and pushes it onto redoStack; redo pops it back and restores the winning player when the restored board is a win.',
      'Bot Search: Hard difficulty runs plain minimax over future boards, scoring faster wins above slower ones. There is no alpha-beta pruning or bitboard.',
    ],
    whyChosen:
      'A 2D array matches the board coordinates directly, and two stacks make undo/redo O(1) without rebuilding the game tree.',
  },
  'connect-four': {
    name: 'Connect Four',
    primaryDSA: '7 Column-Wise LIFO Stacks (CustomStack) on 6×7 Grid',
    algorithm: 'LIFO Physical Gravity Simulation + 4-Directional Raycast Win Check',
    timeComplexity: 'Disc Drop: O(1) push | Win Check: O(1) bounded raycast (scans 4 rays ≤ 3 steps)',
    spaceComplexity: 'O(R × C) = 42 cells total + 7 column stack pointers (O(1) auxiliary space)',
    concepts: [
      'LIFO Stacks (Last-In-First-Out) for Gravity Physics',
      'Directional Vector Raycasting (4 Axis Rays)',
      'Stack Push & Pop for Fast AI Backtracking',
    ],
    howItWorks: [
      'Gravity Physics via Stacks: Each of the 7 columns acts as an independent LIFO Stack. Dropping a disc calls stack.push(player), instantly placing the disc into the lowest open row in O(1) time without looping from the top.',
      'Localized Raycast Win Check: After dropping a disc at (r, c), the engine radiates outward in 4 vector directions (horizontal, vertical, diagonal-up, diagonal-down) up to 3 cells. If 4 consecutive matching discs are found, victory is confirmed in O(1) steps.',
      'AI Backtracking with Pop: When the AI simulates future disc drops, it pushes discs onto columns and simply pops them off when backtracking, eliminating the need to clone the 42-cell board.',
    ],
    whyChosen:
      'Stacks naturally mirror the physical gravity of Connect Four. Discs settle at the lowest slot in O(1), and localized raycasting avoids re-scanning the entire 42-cell board on each move.',
  },
  memory: {
    name: 'Memory Card Flip',
    primaryDSA: 'Fisher–Yates Shuffle + HashMaps (cardMap, streakMap) + Bot LRU Cache (HashMap + DoublyLinkedList)',
    algorithm: 'Fisher–Yates O(n) Shuffle + O(1) HashMap Lookups + LRU Eviction',
    timeComplexity: 'Shuffle: O(n) | Flip / Streak Lookup: O(1) | Bot Memory Lookup: O(1)',
    spaceComplexity: 'O(n) for card objects, HashMap entries, and the bot cache',
    concepts: [
      'Fisher–Yates Unbiased Shuffle',
      'HashMap for Card State and Per-Player Streaks',
      'LRU Cache (HashMap + DoublyLinkedList) for Bot Memory',
    ],
    howItWorks: [
      'Deck Shuffle: core/random.js walks the deck backwards with Fisher–Yates so every permutation is equally likely before cards are indexed.',
      'State Lookup: cardMap stores each card’s face/flipped/matched flags and streakMap stores each player’s streak; both are HashMaps with O(1) access.',
      'Bot Recall: the bot keeps an LRU cache of seen faces (HashMap for O(1) lookup, DoublyLinkedList for recency) and a lock defers the next turn until a mismatch preview resolves.',
    ],
    whyChosen:
      'Fisher–Yates gives an unbiased deck, HashMaps keep lookups O(1), and the LRU cache models a bot that forgets older cards first.',
  },
  minesweeper: {
    name: 'Minesweeper Race',
    primaryDSA: '2D Grid + FIFO Queue (BFS flood fill)',
    algorithm: 'Reserved safeCenter + 8-Neighbor Safe Zone + BFS Pre-Reveal in create()',
    timeComplexity: 'BFS Cascade: O(V + E), E ≤ 8V | Neighbor Counts: O(1) per tile',
    spaceComplexity: 'O(R × C) grid + O(V) queue in the worst-case cascade',
    concepts: [
      'FIFO Queue for Level-Order BFS Expansion',
      'Pre-Reserved Safe Opening Zone',
      '8-Neighbor Counts and Iterative Flood Fill',
    ],
    howItWorks: [
      'Safe Opening Before Mines: create() reserves safeCenter and all 8 of its neighbors before placing mines, so the opening is guaranteed clear without relocating anything on first click.',
      'Pre-Revealed Start: create() runs BFS from safeCenter with a FIFO Queue and reveals the zero-clue cascade immediately, giving both players an identical starting board.',
      'Iterative Expansion: Later safe reveals reuse the same Queue, avoiding recursive stack overflow on large cascades.',
    ],
    whyChosen:
      'Reserving the safe zone up front makes seeded races fair, and an explicit FIFO Queue keeps flood fills iterative and linear-time.',
  },
  '2048': {
    name: '2048 Sliding Puzzle',
    primaryDSA: '4×4 2D Grid + Stack (undoStack, max 3 snapshots with RNG state)',
    algorithm: 'Row-Copy Compaction + Single-Pass Adjacent Merge + Matrix Rotation',
    timeComplexity: 'Slide & Merge: O(16) = O(1) | Spawn Tile: O(empty cells) ≤ 16 | Undo: O(1)',
    spaceComplexity: 'O(1) board + O(3) snapshot frames',
    concepts: [
      'Filter-and-Compact Row Copies',
      'Single-Pass Merge Rule (No Double Merges)',
      'LIFO Stack for Limited Undo with PRNG State',
    ],
    howItWorks: [
      'Row Compaction: each row is filtered into a new array of non-null tiles, compacted to the left in a single pass, then merged pairwise before being written back to the 4×4 grid.',
      'Direction Mapping: up/right/down are rotations of the grid through the same left-slide routine, rotated back afterward so one implementation serves all four directions.',
      'Undo Snapshots: before a valid move the engine pushes grid values, score, phase, winner and RNG state onto undoStack (capped at 3); undo pops the newest snapshot and restores it.',
    ],
    whyChosen:
      'Copy-based compaction keeps each move simple and bounded at 16 cells, while a small stack of snapshots makes undo reversible without replaying the RNG.',
  },
  'speed-sudoku': {
    name: 'Speed Sudoku',
    primaryDSA: 'HashMap[] (rowHash, colHash, boxHash) + conflicts Set',
    algorithm: 'Recursive Backtracking with limitSolutions = 2 Uniqueness Check',
    timeComplexity: 'Move: O(1) HashMap lookup | Backtracking: O(b^m) bounded by grid size',
    spaceComplexity: 'O(N²) board + O(N) HashMap entries per region',
    concepts: [
      'HashMaps for Row, Column, and Box Counts',
      'conflicts Set for O(1) Duplicate Highlighting',
      'Recursive Backtracking with Two-Solution Generation Check',
    ],
    howItWorks: [
      'Generation: create() fills the 4×4 or 6×6 grid with randomized recursive backtracking, then removes clues only while a second-solution check (limitSolutions = 2) still finds exactly one solution.',
      'Instant Conflicts: rowHash, colHash, and boxHash count each digit per region in O(1); updateConflicts puts every cell whose count exceeds one into the conflicts Set.',
      'Subgrid Mapping: Math.floor(r / boxRows) * boxCols + Math.floor(c / boxCols) finds the box HashMap index in O(1).',
    ],
    whyChosen:
      'HashMaps and a conflict Set give O(1) feedback without bitmasks or constraint propagation, and the two-solution check keeps every timed puzzle uniquely solvable.',
  },
  sudoku: {
    name: 'Sudoku (9×9 Classic)',
    primaryDSA: 'HashMap[] (rowHash, colHash, boxHash) + conflicts Set',
    algorithm: 'Recursive Backtracking with limitSolutions = 2 Uniqueness Check',
    timeComplexity: 'Move: O(1) HashMap lookup | Generator: O(9^m) worst case, bounded by clue count',
    spaceComplexity: 'O(81) board + O(81) HashMap entries across 27 regions',
    concepts: [
      '27 HashMaps for Rows, Columns, and 3×3 Boxes',
      'conflicts Set for O(1) Duplicate Highlighting',
      'Recursive Backtracking with Two-Solution Generation Check',
    ],
    howItWorks: [
      'Generation: solveBacktrack fills a seeded grid recursively; clue removal retries with limitSolutions = 2 so the published puzzle has exactly one solution.',
      'Instant Conflicts: rowHash, colHash, and boxHash track digit counts per region; any count above one puts that cell into the conflicts Set.',
      'Move Validation: placing or erasing a digit updates the three HashMaps in O(1), so highlighting never rescans the whole board.',
    ],
    whyChosen:
      'HashMaps keep the 27 constraints explicit and O(1) to check; uniqueness is enforced by bounded backtracking rather than bitmasks or constraint propagation.',
  },
};

export default function DSAInspector({ engine, state, gameTitle, gameId }) {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('concepts'); // 'concepts' | 'live' | 'lab'
  const [lab, setLab] = useState(() => ({ engine, state: engine ? engine.create(4242) : null }));

  useEffect(() => {
    if (engine) setLab({ engine, state: engine.create(4242) });
  }, [engine]);

  if (!engine || !state) return null;

  // Determine game key
  const normalizedKey = (gameId || gameTitle || '').toLowerCase().replace(/\s+/g, '-');
  const dsaInfo =
    GAME_DSA_GUIDE[normalizedKey] ||
    Object.values(GAME_DSA_GUIDE).find((g) => normalizedKey.includes(g.name.toLowerCase())) ||
    GAME_DSA_GUIDE['tic-tac-toe'];

  const labGameId = GAME_REGISTRY.find((game) => game.engine === lab.engine)?.id;
  const LabView = LAB_VIEWS[labGameId] || TicTacToeView;
  // Stable identity keeps MemoryView's mismatch timer from resetting on parent renders.
  const handleLabAction = useCallback((action) => {
    setLab((prev) => {
      if (!prev.state) return prev;
      const result = prev.engine.apply(prev.state, action);
      const nextState = (result && result.state) ? result.state : result;
      return nextState ? { engine: prev.engine, state: { ...nextState } } : prev;
    });
  }, []);

  // Metrics from engine
  const metrics = open && engine.inspect ? engine.inspect(state) : null;

  return (
    <div className="mt-6 slate-slab overflow-hidden">
      {/* Top Banner Header */}
      <div
        onClick={() => setOpen(!open)}
        className="flex items-center justify-between gap-3 px-5 py-3.5 cursor-pointer select-none bg-well/60 hover:bg-well transition-colors"
        style={{ borderBottom: open ? '1px solid #2A3238' : 'none' }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <Icon name="chart" size={20} className="text-lcd shrink-0" />
          <div className="min-w-0">
            <div className="font-display text-sm font-bold text-chalk uppercase truncate">
              DSA Engine Inspector: {dsaInfo.name}
            </div>
            <div className="font-pixel text-[10px] font-bold text-lcd uppercase truncate">
              Primary Structure: {dsaInfo.primaryDSA.split('+')[0].trim()}
            </div>
          </div>
        </div>
        <button type="button" className="keycap-mini inline-flex items-center gap-1.5 px-3 py-1.5 text-xs uppercase shrink-0">
          <Icon name={open ? 'chevronUp' : 'play'} size={14} />
          <span>{open ? 'Close Guide' : 'Open DSA Guide'}</span>
        </button>
      </div>

      {open && (
        <div className="p-5 sm:p-6 flex flex-col gap-5">
          <div className="flex gap-2 border-b border-hairline pb-3 flex-wrap">
            <button onClick={() => setActiveTab('concepts')} className={`mode-pill inline-flex items-center gap-2 ${activeTab === 'concepts' ? 'active' : ''}`}>
              <Icon name="brain" size={15} />
              <span>DSA Concepts &amp; Architecture</span>
            </button>
            <button onClick={() => setActiveTab('live')} className={`mode-pill inline-flex items-center gap-2 ${activeTab === 'live' ? 'active' : ''}`}>
              <Icon name="zap" size={15} />
              <span>Live Engine State</span>
            </button>
            <button onClick={() => setActiveTab('lab')} className={`mode-pill inline-flex items-center gap-2 ${activeTab === 'lab' ? 'active' : ''}`}>
              <Icon name="gamepad" size={15} />
              <span>Try the Logic</span>
            </button>
          </div>

          {activeTab === 'concepts' && (
            <div className="flex flex-col gap-5">
              <div className="rounded-xl p-4 bg-lcd-tint border border-lcd/40">
                <div className="flex items-center gap-2 mb-1.5">
                  <Icon name="bulb" size={18} className="text-lcd" />
                  <strong className="font-pixel text-[10px] font-bold uppercase tracking-wider text-lcd">
                    Why this Data Structure was Chosen
                  </strong>
                </div>
                <p className="text-sm text-chalk leading-relaxed m-0">{dsaInfo.whyChosen}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { icon: 'package', label: 'Primary Data Structure', value: dsaInfo.primaryDSA, cls: 'text-chalk' },
                  { icon: 'cog', label: 'Core Algorithm', value: dsaInfo.algorithm, cls: 'text-lcd' },
                  { icon: 'timer', label: 'Time Complexity', value: dsaInfo.timeComplexity, cls: 'text-lcd font-mono-tab' },
                  { icon: 'database', label: 'Space Complexity', value: dsaInfo.spaceComplexity, cls: 'text-chalk font-mono-tab' },
                ].map((card) => (
                  <div key={card.label} className="bg-well border border-hairline rounded-lg p-3.5">
                    <span className="font-pixel text-[10px] font-bold uppercase text-muted inline-flex items-center gap-1.5">
                      <Icon name={card.icon} size={12} /> {card.label}
                    </span>
                    <div className={`text-sm font-bold mt-1.5 leading-relaxed ${card.cls}`}>{card.value}</div>
                  </div>
                ))}
              </div>

              <div>
                <h4 className="font-display text-sm font-bold text-chalk uppercase mb-2 inline-flex items-center gap-2">
                  <Icon name="puzzle" size={16} className="text-lcd" /> Core Concepts Used
                </h4>
                <div className="flex flex-wrap gap-2">
                  {dsaInfo.concepts.map((concept, idx) => (
                    <span key={idx} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-lcd-tint border border-lcd/40 text-lcd text-xs font-semibold">
                      <Icon name="check" size={12} /> {concept}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-display text-sm font-bold text-chalk uppercase mb-2 inline-flex items-center gap-2">
                  <Icon name="cog" size={16} className="text-lcd" /> How It Works During Gameplay
                </h4>
                <div className="flex flex-col gap-2">
                  {dsaInfo.howItWorks.map((step, idx) => (
                    <div key={idx} className="flex gap-3 bg-well border border-hairline rounded-lg p-3.5">
                      <span className="w-6 h-6 rounded-sm bg-lcd text-ink font-pixel text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <p className="text-sm text-muted leading-relaxed m-0">{step}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'live' && (
            <div>
              <p className="text-xs text-muted mb-3">
                Active game runtime state inspected directly from the JavaScript DSA engine:
              </p>
              {metrics ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {Object.entries(metrics).map(([key, val]) => (
                    <div key={key} className="bg-well border border-hairline rounded-lg p-3.5">
                      <div className="font-pixel text-[10px] font-bold uppercase text-muted">{key}</div>
                      <div className="font-mono-tab text-sm font-bold text-lcd mt-1.5 break-all">
                        {typeof val === 'object' ? JSON.stringify(val) : String(val)}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted">No metrics available for active game engine state.</p>
              )}
            </div>
          )}

          {activeTab === 'lab' && (
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-muted m-0">Sandbox — live match unaffected.</p>
                <button type="button" onClick={() => setLab((prev) => ({ ...prev, state: prev.engine.create(4242) }))} className="keycap-mini px-3 py-1.5 text-xs uppercase">
                  Reset Lab
                </button>
              </div>
              {lab.state && (
                <div className="bg-well border border-hairline rounded-xl p-3 sm:p-4">
                  <LabView state={lab.state} onAction={handleLabAction} keyboardEnabled={false} />
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
