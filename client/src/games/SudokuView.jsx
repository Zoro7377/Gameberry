// Gameberry — Sudoku deduction grid.
import React, { useState, useEffect } from 'react';

export default function SudokuView({ state, onAction, disabled = false, keyboardEnabled = true }) {
  const { board, given, conflicts, phase } = state;
  const [selected, setSelected] = useState([0, 0]);

  useEffect(() => {
    if (!keyboardEnabled) return undefined;
    function handleKeyDown(e) {
      if (disabled || phase !== 'playing') return;
      const [r, c] = selected;
      if (e.key.startsWith('Arrow')) e.preventDefault();
      if (e.key >= '1' && e.key <= '9') {
        onAction({ type: 'move', row: r, col: c, val: Number(e.key) });
      } else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
        onAction({ type: 'move', row: r, col: c, val: 0 });
      } else if (e.key === 'ArrowUp') {
        setSelected(([pr, pc]) => [Math.max(0, pr - 1), pc]);
      } else if (e.key === 'ArrowDown') {
        setSelected(([pr, pc]) => [Math.min(8, pr + 1), pc]);
      } else if (e.key === 'ArrowLeft') {
        setSelected(([pr, pc]) => [pr, Math.max(0, pc - 1)]);
      } else if (e.key === 'ArrowRight') {
        setSelected(([pr, pc]) => [pr, Math.min(8, pc + 1)]);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selected, disabled, phase, onAction, keyboardEnabled]);

  return (
    <div className="flex flex-col items-center gap-4 w-full">
      <span className="badge">9×9 · DEDUCTION GRID</span>

      <div className="board-well p-2 sm:p-4 w-full max-w-[460px] aspect-square">
        <div className="grid grid-cols-9 gap-0 w-full h-full overflow-hidden rounded-lg">
          {board.map((row, r) => row.map((val, c) => {
            const isGiven = given[r][c];
            const isSelected = selected[0] === r && selected[1] === c;
            const hasConflict = conflicts.has(`${r},${c}`);
            const thickRight = (c + 1) % 3 === 0 && c !== 8;
            const thickBottom = (r + 1) % 3 === 0 && r !== 8;
            return (
              <button
                key={`${r}-${c}`}
                onClick={() => {
                  if (disabled || phase !== 'playing') return;
                  setSelected([r, c]);
                }}
                className={`flex items-center justify-center font-pixel text-base sm:text-xl leading-none transition-colors ${
                  isSelected
                    ? 'bg-lcd text-ink'
                    : hasConflict
                      ? 'bg-[#2C1518] text-[#E6ECE8]'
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

      <div className="flex gap-1.5 sm:gap-2 flex-wrap justify-center max-w-[460px]">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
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
      <p className="text-xs text-muted font-semibold text-center">
        Arrows to move · 1–9 to fill · 0 / Delete to erase
      </p>
    </div>
  );
}
