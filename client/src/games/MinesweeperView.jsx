// Gameberry — Minesweeper field with BFS cascade and flag tool.
import React, { useEffect, useState } from 'react';
import { Icon } from '../components/AppIcon.jsx';

const NUMBER_COLORS = [
  'transparent', '#9BBC0F', '#E6ECE8', '#B2D419', '#9BBC0F',
  '#E6ECE8', '#B2D419', '#E6ECE8', '#9BBC0F',
];

const FlagIcon = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
    <path d="M6 3v18M6 4h11l-2.3 3.8L17 11.5H6" stroke="#9BBC0F" strokeWidth="2.4" strokeLinecap="square" fill="#9BBC0F" />
  </svg>
);
const MineIcon = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
    <circle cx="12" cy="12" r="5" fill="#0F1A0A" />
    <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" stroke="#0F1A0A" strokeWidth="2.2" strokeLinecap="square" />
  </svg>
);

export default function MinesweeperView({ state, onAction, disabled = false, keyboardEnabled = true }) {
  const { rows, cols, grid, phase, flagsCount, mineCount } = state;
  const [clickMode, setClickMode] = useState('reveal');

  useEffect(() => {
    if (disabled || keyboardEnabled === false) return undefined;
    function handleKeyDown(e) {
      if (phase !== 'playing' || (e.key !== 'f' && e.key !== 'F')) return;
      setClickMode((mode) => (mode === 'flag' ? 'reveal' : 'flag'));
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [disabled, keyboardEnabled, phase]);

  const handleCellClick = (r, c) => {
    if (disabled || phase !== 'playing') return;
    if (clickMode === 'flag') onAction({ type: 'flag', row: r, col: c });
    else onAction({ type: 'reveal', row: r, col: c });
  };

  return (
    <div className="flex flex-col items-center gap-4 w-full">
      <div className="flex gap-3 items-center flex-wrap justify-center">
        <span className="font-pixel text-[11px] font-bold text-lcd bg-lcd-tint border border-lcd/40 px-2 py-1 rounded inline-flex items-center gap-1.5">
          <Icon name="flag" size={13} /> {flagsCount} / {mineCount} MINES
        </span>
        <div className="flex gap-1 bg-well p-1 rounded-lg border border-hairline">
          <button
            onClick={() => setClickMode('reveal')}
            className={`mode-pill inline-flex items-center gap-1.5 ${clickMode === 'reveal' ? 'active' : ''}`}
          >
            <Icon name="pickaxe" size={14} /> Dig Mode
          </button>
          <button
            onClick={() => setClickMode('flag')}
            className={`mode-pill inline-flex items-center gap-1.5 ${clickMode === 'flag' ? 'active' : ''}`}
          >
            <Icon name="flag" size={14} /> Flag Mode
          </button>
        </div>
      </div>

      <div
        className={`board-well p-3 w-full max-w-[440px] aspect-square ${phase === 'lost' ? 'anim-shake' : ''}`}
        onContextMenu={(e) => e.preventDefault()}
      >
        <div
          className="grid gap-1 w-full h-full"
          style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))` }}
        >
          {grid.map((row, r) => row.map((cell, c) => {
            const revealed = cell.revealed;
            const clue = cell.neighborMines || 0;
            return (
              <button
                key={`${r}-${c}`}
                onClick={() => handleCellClick(r, c)}
                onContextMenu={(e) => {
                  e.preventDefault();
                  if (!disabled && phase === 'playing') onAction({ type: 'flag', row: r, col: c });
                }}
                disabled={disabled || (revealed && clue === 0)}
                className={`rounded flex items-center justify-center transition-colors ${
                  revealed
                    ? cell.mine
                      ? 'bg-lcd border border-ink'
                      : 'bg-[#121619] border border-[#1E2429]'
                    : 'bg-[#22292F] hover:bg-[#2C353D] border border-[#38434C] hover:border-lcd/60 cursor-pointer'
                }`}
                style={revealed && clue > 0 ? { color: NUMBER_COLORS[clue] } : undefined}
                aria-label={revealed ? (cell.mine ? 'Mine' : clue ? `${clue} neighbouring mines` : 'Safe tile') : (cell.flagged ? 'Flagged tile' : 'Hidden tile')}
              >
                {cell.flagged && !revealed
                  ? <FlagIcon />
                  : revealed
                    ? cell.mine
                      ? <MineIcon />
                      : clue > 0
                        ? <span className="font-pixel font-bold text-[10px] sm:text-xs">{clue}</span>
                        : ''
                    : ''}
              </button>
            );
          }))}
        </div>
      </div>
      <p className="text-xs text-muted font-semibold">Right-click (or toggle Flag Mode) to pin a flag · first click is always safe</p>
    </div>
  );
}
