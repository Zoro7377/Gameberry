// Gameberry — Tic-Tac-Toe LCD board.
import React from 'react';

const XMark = () => (
  <svg viewBox="0 0 64 64" className="w-16 h-16 max-w-full max-h-full pointer-events-none" aria-hidden="true">
    <path d="M18 18 L46 46" stroke="#9BBC0F" strokeWidth="9.5" strokeLinecap="square" className="animate-stroke-x1" />
    <path d="M46 18 L18 46" stroke="#9BBC0F" strokeWidth="9.5" strokeLinecap="square" className="animate-stroke-x2" />
  </svg>
);
const OMark = () => (
  <svg viewBox="0 0 64 64" className="w-16 h-16 max-w-full max-h-full pointer-events-none" aria-hidden="true">
    <circle cx="32" cy="32" r="18" fill="none" stroke="#E6ECE8" strokeWidth="9.5" strokeLinecap="square" className="animate-stroke-o" />
  </svg>
);

export default function TicTacToeView({ state, onAction, disabled = false }) {
  const { board, currentPlayer, phase, winLine } = state;
  const isP1 = currentPlayer === 0;

  const isWinningCell = (r, c) => Boolean(winLine?.some(([wr, wc]) => wr === r && wc === c));
  const strike = winLine?.length
    ? {
        from: winLine[0],
        to: winLine[winLine.length - 1],
        winner: board[winLine[0][0]][winLine[0][1]],
      }
    : null;

  return (
    <div className="flex flex-col items-center gap-4 w-full">
      <span className={`badge ${isP1 ? 'badge-blue' : ''}`}>
        {phase === 'playing'
          ? isP1 ? 'X · PLAYER 1 TURN' : 'O · PLAYER 2 TURN'
          : phase === 'won' ? 'MATCH DECIDED' : 'DRAW MATCH'}
      </span>

      <div className="board-well p-3 sm:p-4 w-full max-w-[380px] aspect-square relative min-h-0 shrink-0 overflow-hidden">
        {strike && (
          <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 w-full h-full z-10" aria-hidden="true">
            <line
              x1={(strike.from[1] + 0.5) * (100 / 3)}
              y1={(strike.from[0] + 0.5) * (100 / 3)}
              x2={(strike.to[1] + 0.5) * (100 / 3)}
              y2={(strike.to[0] + 0.5) * (100 / 3)}
              stroke={strike.winner === 0 ? '#9BBC0F' : '#E6ECE8'}
              strokeWidth="4.5"
              strokeLinecap="square"
            />
          </svg>
        )}
        <div className="grid grid-cols-3 grid-rows-3 gap-2 sm:gap-3 w-full h-full min-h-0 overflow-hidden">
          {board.map((row, r) => row.map((cell, c) => {
            const isWin = isWinningCell(r, c);
            const filled = cell !== null;
            return (
              <button
                key={`${r}-${c}`}
                onClick={() => onAction({ type: 'move', row: r, col: c })}
                disabled={disabled || filled || phase !== 'playing'}
                className={`relative min-w-0 min-h-0 overflow-hidden bg-chassis hover:bg-elevated border rounded-xl flex items-center justify-center transition-colors shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] ${
                  isWin ? 'border-lcd bg-lcd-tint' : 'border-hairline hover:border-lcd/60'
                }`}
                aria-label={filled ? (cell === 0 ? 'X' : 'O') : `Square ${r * 3 + c + 1}`}
              >
                {cell === 0 ? <XMark /> : cell === 1 ? <OMark /> : (
                  <span className="opacity-0 hover:opacity-50 font-mono-tab text-xs font-bold text-lcd">{r * 3 + c + 1}</span>
                )}
              </button>
            );
          }))}
        </div>
      </div>
    </div>
  );
}
