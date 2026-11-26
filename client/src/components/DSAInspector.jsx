// client/src/components/DSAInspector.jsx — Interactive Game Engine & DSA Concept Inspector
// Explains the data structures, how they work during gameplay, and complexity (no interview questions)
import React, { useEffect, useState } from 'react';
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
    primaryDSA: '1D Flattened Array / Bitboard (9 cells)',
    algorithm: 'Minimax with Alpha-Beta Pruning + Precomputed 8-Line Win Check',
    timeComplexity: 'Move Placement: O(1) | Win Check: O(1) (8 lines) | AI Minimax: O(b^d) ≤ 9! pruned to <3,000 states',
    spaceComplexity: 'O(1) auxiliary space (9 cells) + O(d) recursion stack depth ≤ 9',
    concepts: [
      '1D Contiguous Array Representation (Index = Row × 3 + Col)',
      'Precomputed Lookup Tables for Instant Win Detection',
      'Minimax Decision Tree for Unbeatable Bot Intelligence',
    ],
    howItWorks: [
      'Grid in Memory: Instead of a nested 2D array, the 3×3 board is stored as a single 9-element 1D array. Tapping row r, col c maps directly to index (r × 3 + c) in O(1) time with optimal CPU cache alignment.',
      'Instant Win Verification: When a player marks a cell, the engine checks 8 pre-calculated winning triplets (3 rows, 3 columns, 2 diagonals) in O(1) time without looping.',
      'AI Tree Search: The RoboRival bot evaluates a game tree of future states using Minimax with Alpha-Beta pruning, discarding inferior moves instantly to play an optimal game with zero lag.',
    ],
    whyChosen:
      'A 1D array eliminates nested pointer indirection and guarantees O(1) memory access, while precomputed win triplets avoid redundant board scans on every turn.',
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
  'memory': {
    name: 'Memory Card Flip',
    primaryDSA: 'Array Permutation + Transient Selection Buffer (Size 2) + Card State Bitmask',
    algorithm: 'Fisher-Yates O(n) In-Place Random Shuffle + Self-Healing Transition Lock',
    timeComplexity: 'Shuffle: O(n) | Card Flip: O(1) | Pair Comparison: O(1) | Match Resolution: O(1)',
    spaceComplexity: 'O(n) auxiliary space for card objects (icon, flipped, matched flags)',
    concepts: [
      'Fisher-Yates Algorithm for Unbiased Random Card Shuffling',
      'Transient 2-Card Selection Buffer',
      'State-Machine Lock to Prevent Fast-Clicking Glitches',
    ],
    howItWorks: [
      'Unbiased Card Shuffle: At match start, card pairs are shuffled using the Fisher-Yates algorithm. It walks backwards from the last index, swapping each card with a random prior index in O(n) time, ensuring every permutation is equally likely.',
      'Transient Selection Buffer: Clicking card 1 stores its index in a temporary buffer of size 2. Clicking card 2 compares their icon IDs in O(1) time.',
      'Self-Healing State Lock: If the two cards match, their matched flags become true and the player scores. If they mismatch, a lock prevents clicks during the preview and self-heals on the next interaction to prevent game freezes.',
    ],
    whyChosen:
      'Fisher-Yates provides mathematical uniformity without bias, while a size-2 selection buffer handles pair resolution cleanly with minimal memory overhead.',
  },
  'minesweeper': {
    name: 'Minesweeper Race',
    primaryDSA: '2D Adjacency Matrix + FIFO Queue (CustomQueue) for Breadth-First Search (BFS)',
    algorithm: 'Iterative BFS Flood Fill + 8-Neighbor Moore Convolution + First-Click Safe Guarantee',
    timeComplexity: 'BFS Cascade Reveal: O(V + E) where V = R × C and E ≤ 8V | Neighbor Calculation: O(1) per tile',
    spaceComplexity: 'O(V) FIFO queue capacity in worst-case cascade reveal + O(R × C) grid memory',
    concepts: [
      'FIFO Queue (First-In-First-Out) for Level-Order Wave Expansion',
      'Breadth-First Search (BFS) Flood Fill',
      '8-Neighbor Moore Convolution for Surrounding Mine Counts',
    ],
    howItWorks: [
      'First-Click Safe Guarantee: On the player\'s first click, if the tile is a mine, the engine relocates it to an open corner and recomputes neighbor counts in O(M) time so you never lose on turn one.',
      'Iterative BFS Flood Fill: Clicking a blank cell (0 neighboring mines) pushes it into a FIFO Queue. The engine dequeues tiles one by one, reveals them, and enqueues their unrevealed safe neighbors in concentric waves.',
      'Queue vs Recursion Safety: Using an explicit FIFO Queue prevents "Maximum call stack size exceeded" browser crashes that happen with deep recursive flood fill on large grids.',
    ],
    whyChosen:
      'An iterative FIFO Queue ensures smooth, non-blocking cascade reveals across the board without stack overflow risk, exploring safe tiles in linear O(V + E) time.',
  },
  '2048': {
    name: '2048 Sliding Puzzle',
    primaryDSA: '4×4 2D Matrix Grid + Dynamic Sliding Vectors',
    algorithm: 'Two-Pointer In-Place Array Compaction & Single-Pass Adjacent Tile Merging',
    timeComplexity: 'Slide & Merge Move: O(N²) = O(16) = O(1) | Spawn Random Tile: O(empty cells) ≤ 16',
    spaceComplexity: 'O(1) auxiliary space (fixed 4×4 board)',
    concepts: [
      'Two-Pointer Technique for In-Place Array Compaction',
      'Single-Pass Merge Rule (No Tile Merges Twice in One Swipe)',
      'Matrix Rotation for 4-Directional Movement Reuse',
    ],
    howItWorks: [
      'Two-Pointer Compaction: When swiping left, a read pointer skips zeroes while a write pointer packs nonzero tiles into the leftmost slots in a single O(N) pass per row.',
      'Single-Pass Merge Rule: If two adjacent compacted tiles share the same value (e.g. [4, 4]), they merge into 8. The write pointer advances past the merged tile so it cannot merge again in the same turn.',
      'Direction Mapping: Rather than writing 4 separate sliding algorithms, columns and rows are rotated, processed through the core left-slide compaction, and rotated back with zero code duplication.',
    ],
    whyChosen:
      'The two-pointer technique compacts and merges tiles in a single pass of length N, running in O(1) time for the 4×4 board without temporary array allocations.',
  },
  'speed-sudoku': {
    name: 'Speed Sudoku',
    primaryDSA: 'Compact 4×4 / 6×6 2D Matrix + Bitmask Integer Sets',
    algorithm: 'Constraint Satisfaction Backtracking + Bitwise Conflict Detection',
    timeComplexity: 'Cell Conflict Check: O(1) bitwise lookup | DFS Backtracking: O(b^m)',
    spaceComplexity: 'O(N²) board cells + O(N) row/column/box bitmask registers',
    concepts: [
      'Integer Bitmasks for O(1) Digit Uniqueness Checking',
      'Constraint Satisfaction Problem (CSP) Invariant Checks',
      'Real-Time Conflict Highlighting Without Full Board Scans',
    ],
    howItWorks: [
      'Bitmask Uniqueness Check: Each row, column, and subgrid maintains a bit field where bit k represents whether digit k is present. Testing if a digit already exists evaluates (mask & (1 << digit)) in a single CPU instruction.',
      'Instant Conflict Detection: Because validation runs in O(1) time via bitwise operators rather than scanning all 36 cells with nested loops, the game delivers silky 60 FPS speed solving.',
      'Subgrid Coordinate Mapping: Determining which sub-box a cell belongs to uses integer division Math.floor(r / boxRows) * boxCols + Math.floor(c / boxCols) in O(1) time.',
    ],
    whyChosen:
      'Bitmask integer registers reduce row, column, and box validation to instantaneous bitwise AND operations, giving zero input latency during high-speed puzzle solving.',
  },
  'sudoku': {
    name: 'Sudoku (9×9 Classic)',
    primaryDSA: '9×9 2D Board + Row, Column, and 3×3 Box Bitmasks',
    algorithm: 'Constraint Satisfaction Problem (CSP) + Recursive DFS Backtracking with Constraint Propagation',
    timeComplexity: 'Move Placement: O(1) | Bitwise Validation: O(1) | Full Solver: Worst-case O(9^m), pruned to <5ms',
    spaceComplexity: 'O(81) = O(1) fixed space + O(m) recursion stack depth ≤ 81',
    concepts: [
      '9-Bit Binary Registers (Bits 1–9 represent digits 1–9)',
      'Depth-First Search (DFS) with Constraint Propagation',
      'Exact Cover Problem Modeling',
    ],
    howItWorks: [
      'Region Constraint Registers: The 81-cell board is governed by 27 regions (9 rows, 9 columns, 9 boxes). Each region is tracked by a 9-bit integer register.',
      'O(1) Digit Validation: Entering a digit sets its corresponding bit. Checking for duplicates takes a single bitwise operation, giving instant feedback when a number conflicts.',
      'Constraint Propagation Solver: When generating puzzles, the engine uses depth-first backtracking with constraint propagation to eliminate invalid choices upfront, ensuring every puzzle has a guaranteed unique solution.',
    ],
    whyChosen:
      'Bitmask registers allow 27 regional constraints to be validated simultaneously with bitwise logic, making move placement O(1) and puzzle solving ultra-fast.',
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
  const handleLabAction = (action) => {
    if (!lab.state) return;
    const result = lab.engine.apply(lab.state, action);
    const nextState = (result && result.state) ? result.state : result;
    if (nextState) setLab({ engine: lab.engine, state: { ...nextState } });
  };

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
                Active game runtime state inspected directly from the JavaScript/Java DSA engine:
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
