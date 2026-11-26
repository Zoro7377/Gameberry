// Gameberry — house manual copy for the "How to Play" drawer.
// Kept separate from rendering so every game's rules stay in one place.

export const TABLE_COPY = {
  'tic-tac-toe': {
    title: 'Tic-Tac-Toe',
    category: '2-Player Duel',
    tagline: 'Three in a row. Classic monochrome duel against the Gameberry CPU or another player beside you.',
    rules: [
      { heading: 'WIN', copy: 'Get 3 marks in a row. Player wins, round ends. Diagram: X X X on a winning line.', stamp: 'X X X' },
      { heading: 'DEFEAT', copy: 'Opponent gets 3 in a row. Player loses, round ends.', stamp: 'O O O' },
      { heading: 'DRAW', copy: 'Board full, no 3 in a row. No winner, round ends.', stamp: 'X O X' },
    ],
    shortcuts: [
      { key: '1 – 9', desc: 'Mark square' },
      { key: 'R', desc: 'Reset board' },
    ],
  },
  'connect-four': {
    title: 'Connect Four',
    category: '2-Player Duel',
    tagline: 'Drop discs into seven column stacks and connect four before your rival does.',
    rules: [
      { heading: 'CONNECT 4', copy: 'Four of your discs in a row — horizontal, vertical, or diagonal — wins the table.', stamp: 'circleDot' },
      { heading: 'COLUMN STACKS', copy: 'Discs fall to the lowest empty row in a column. Each column is a LIFO stack.', stamp: 'STACK' },
      { heading: 'DRAW', copy: 'If the 6×7 grid fills without a line of four, the round is a draw.', stamp: 'FULL' },
    ],
    shortcuts: [
      { key: '1 – 7', desc: 'Drop in column' },
      { key: 'Z', desc: 'Undo move' },
    ],
  },
  memory: {
    title: 'Card Flip Match',
    category: 'Visual Memory',
    tagline: 'Turn over matching lime-green retro emblems in as few flips as possible.',
    rules: [
      { heading: 'CLEAR DECK', copy: 'Flip two cards per turn. Matching emblems lock face-up.', stamp: '2×' },
      { heading: 'FEWEST TURNS', copy: 'Remember card positions to beat your lowest move record.', stamp: 'MIN' },
      { heading: 'STREAK BONUS', copy: 'Back-to-back pairs build a streak multiplier on the board.', stamp: '2X' },
    ],
    shortcuts: [
      { key: 'Click', desc: 'Flip card' },
      { key: 'R', desc: 'Reshuffle deck' },
    ],
  },
  minesweeper: {
    title: 'Minesweeper Race',
    category: 'Spatial Deduction',
    tagline: 'Flag hidden hazards using numbered neighbor clues and clean deduction.',
    rules: [
      { heading: 'CLEAR FIELD', copy: 'Open every safe tile. Your first click is always guaranteed safe.', stamp: '1 2' },
      { heading: 'HAZARD HIT', copy: 'Numbers count mines in the 8 surrounding tiles. Uncovering a mine ends the run.', stamp: 'bomb' },
      { heading: 'LCD FLAGS', copy: 'Right-click (or press F) to pin a green flag over suspected mines.', stamp: 'flag' },
    ],
    shortcuts: [
      { key: 'Left-Click', desc: 'Reveal tile' },
      { key: 'Right-Click / F', desc: 'Plant flag' },
    ],
  },
  '2048': {
    title: '2048',
    category: 'Sliding Tile Puzzle',
    tagline: 'Slide numbered tiles across the obsidian tray to forge glowing lime powers of two.',
    rules: [
      { heading: 'MERGE TO 2048', copy: 'Equal numbers collide and double. Build a 2048 tile to win.', stamp: '2048' },
      { heading: 'GRID LOCKED', copy: 'When all 16 spaces fill with no adjacent pairs left, the run ends.', stamp: 'FULL' },
      { heading: 'SINGLE UNDO', copy: 'Press Z or click Undo to step back one slide if trapped.', stamp: 'UNDO' },
    ],
    shortcuts: [
      { key: 'Arrows / WASD', desc: 'Slide tray' },
      { key: 'Z', desc: 'Undo last move' },
    ],
  },
  sudoku: {
    title: 'Sudoku',
    category: 'Number Logic',
    tagline: 'Deductive number placement across classic 9×9 grids.',
    rules: [
      { heading: 'SOLVE GRID', copy: 'Place each digit once per row, column, and shaded region.', stamp: '1-9' },
      { heading: 'STRIKE LIMIT', copy: 'Three wrong digits end the puzzle. Use Notes when uncertain.', stamp: 'xCircle' },
      { heading: 'PENCIL MARKS', copy: 'Press N to jot small candidate numbers inside empty squares.', stamp: '2 4 7' },
    ],
    shortcuts: [
      { key: 'Arrows', desc: 'Move selection' },
      { key: '1 – 9', desc: 'Enter digit' },
      { key: 'N', desc: 'Pencil Notes' },
    ],
  },
  'speed-sudoku': {
    title: 'Speed Sudoku',
    category: 'Number Logic',
    tagline: 'Beat the piezo countdown on compact 4×4 and 6×6 logic grids.',
    rules: [
      { heading: 'BEAT THE CLOCK', copy: 'Complete the grid before the countdown reaches zero.', stamp: '00:00' },
      { heading: 'SOLVE GRID', copy: 'Place each digit once per row, column, and shaded region.', stamp: '1-6' },
      { heading: 'PACE YOURSELF', copy: 'Use the number pad, erase mistakes, and watch the LCD timer.', stamp: 'play' },
    ],
    shortcuts: [
      { key: 'Arrows', desc: 'Move selection' },
      { key: '1 – 9', desc: 'Enter digit' },
      { key: '0', desc: 'Erase cell' },
    ],
  },
};

export const TABLE_ORDER = [
  'tic-tac-toe', 'connect-four', 'memory', 'minesweeper', '2048', 'sudoku', 'speed-sudoku',
];

export const EMBLEMS = [
  { id: 'snake', label: 'Xenzia' },
  { id: 'compass', label: 'Navigator' },
  { id: 'knight', label: 'Tactician' },
  { id: 'prism', label: 'Architect' },
  { id: 'monolith', label: 'Minimalist' },
  { id: 'sol', label: 'Solstice' },
];
