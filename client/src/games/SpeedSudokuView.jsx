// Gameberry — Speed Sudoku timed compact grids (4×4 / 6×6).
import React, { useState, useEffect } from 'react';
import { Icon } from '../components/AppIcon.jsx';

export default function SpeedSudokuView({ state, onAction, disabled = false, keyboardEnabled = true }) {
  const { size, board, given, conflicts, phase } = state;
  const [selected, setSelected] = useState([0, 0]);
  const boxRows = 2;
  const boxCols = size === 4 ? 2 : 3;

  useEffect(() => {
    setSelected(([r, c]) => [Math.min(r, size - 1), Math.min(c, size - 1)]);
  }, [size]);

  useEffect(() => {
    if (!keyboardEnabled) return undefined;
    function handleKeyDown(e) {
      if (disabled || phase !== 'playing') return;
      const [r, c] = selected;
      if (e.key.startsWith('Arrow')) e.preventDefault();
      const num = Number(e.key);
      if (num >= 1 && num <= size) {
        onAction({ type: 'move', row: r, col: c, val: num });
      } else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
        onAction({ type: 'move', row: r, col: c, val: 0 });
      } else if (e.key === 'ArrowUp') {
        setSelected(([pr, pc]) => [Math.max(0, pr - 1), pc]);
      } else if (e.key === 'ArrowDown') {
        setSelected(([pr, pc]) => [Math.min(size - 1, pr + 1), pc]);
      } else if (e.key === 'ArrowLeft') {
        setSelected(([pr, pc]) => [pr, Math.max(0, pc - 1)]);
      } else if (e.key === 'ArrowRight') {
        setSelected(([pr, pc]) => [pr, Math.min(size - 1, pc + 1)]);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selected, disabled, phase, size, onAction, keyboardEnabled]);

  if (phase === 'dnf') {
    return (
      <div className="flex flex-col items-center gap-3 text-center py-10">
        <div className="font-display text-4xl font-bold text-chalk uppercase inline-flex items-center gap-3">
          <Icon name="alarm" size={36} className="text-lcd" /> DNF
        </div>
        <p className="text-sm text-muted max-w-sm">Time expired before the grid was complete. Reset the table to try again.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4 w-full">
      <span className="badge">{size}×{size} · TIMED GRID</span>

      <div className="board-well p-2 sm:p-4 w-full" style={{ maxWidth: size === 4 ? 360 : 480 }}>
        <div className="grid gap-0 w-full aspect-square" style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}>
          {board.map((row, r) => row.map((val, c) => {
            const isGiven = given[r][c];
            const isSelected = selected[0] === r && selected[1] === c;
            const hasConflict = conflicts.has(`${r},${c}`);
            const thickRight = (c + 1) % boxCols === 0 && c !== size - 1;
            const thickBottom = (r + 1) % boxRows === 0 && r !== size - 1;
            return (
              <button
                key={`${r}-${c}`}
                onClick={() => {
                  if (disabled || phase !== 'playing') return;
                  setSelected([r, c]);
                }}
                className={`flex items-center justify-center font-pixel text-xl sm:text-3xl leading-none transition-colors ${
                  isSelected
                    ? 'bg-lcd text-ink'
                    : hasConflict
                      ? 'bg-[#2C1518] text-chalk'
                      : isGiven
                        ? 'bg-[#151A1E] text-chalk'
                        : 'bg-[#11161A] text-lcd'
                }`}
                style={{
                  borderRight: thickRight ? '2px solid #4A555E' : '1px solid #232B31',
                  borderBottom: thickBottom ? '2px solid #4A555E' : '1px solid #232B31',
                }}
                aria-label={`Row ${r + 1} column ${c + 1}${val ? ` value ${val}` : ''}`}
              >
                {val !== 0 ? val : ''}
              </button>
            );
          }))}
        </div>
      </div>

      <div className="flex gap-1.5 sm:gap-2 flex-wrap justify-center">
        {Array.from({ length: size }, (_, i) => i + 1).map((num) => (
          <button
            key={num}
            onClick={() => onAction({ type: 'move', row: selected[0], col: selected[1], val: num })}
            disabled={disabled || phase !== 'playing'}
            className="keycap-mini w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center font-pixel text-sm sm:text-base"
          >
            {num}
          </button>
        ))}
        <button
          onClick={() => onAction({ type: 'move', row: selected[0], col: selected[1], val: 0 })}
          disabled={disabled || phase !== 'playing'}
          className="keycap-dark px-4 py-2 text-xs uppercase"
        >
          Erase
        </button>
      </div>
      <p className="text-xs text-muted font-semibold text-center">Beat the countdown · arrows to move, digits to fill</p>
    </div>
  );
}
