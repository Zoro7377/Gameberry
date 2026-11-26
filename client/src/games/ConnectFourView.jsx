// Gameberry — Connect Four column-stack board.
import React, { useEffect, useState } from 'react';
import { Icon } from '../components/AppIcon.jsx';

export default function ConnectFourView({ state, onAction, disabled = false, keyboardEnabled = true }) {
  const { grid, columns, currentPlayer, phase, winCells } = state;
  const [hoverCol, setHoverCol] = useState(null);
  const isP1 = currentPlayer === 0;
  const isWinCell = (r, c) => Boolean(winCells?.some(([wr, wc]) => wr === r && wc === c));

  useEffect(() => {
    if (disabled || keyboardEnabled === false) return undefined;
    function handleKeyDown(e) {
      if (phase !== 'playing' || !/^[1-7]$/.test(e.key)) return;
      onAction({ type: 'drop', col: Number(e.key) - 1 });
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [disabled, keyboardEnabled, phase, onAction]);

  return (
    <div className="flex flex-col items-center gap-4 w-full">
      <span className={`badge inline-flex items-center gap-1.5 ${isP1 ? 'badge-blue' : ''}`}>
        {phase === 'playing' ? (
          <>
            <Icon name={isP1 ? 'circleDot' : 'diamond'} size={13} />
            {isP1 ? 'GREEN DISC · P1 TURN' : 'CHALK DISC · P2 TURN'}
          </>
        ) : phase === 'won' ? 'FOUR IN A ROW!' : 'BOARD FULL · DRAW'}
      </span>

      <div className="board-well p-2 sm:p-4 w-full max-w-[500px] flex justify-center">
        <div className="grid grid-cols-7 gap-1 sm:gap-2 w-full justify-center" role="grid" aria-label="Connect Four board">
          {Array.from({ length: 7 }).map((_, c) => {
            const colFull = columns[c].size >= 6;
            const canDrop = !disabled && phase === 'playing' && !colFull;
            return (
              <div
                key={c}
                onClick={() => { if (canDrop) onAction({ type: 'drop', col: c }); }}
                onMouseEnter={() => setHoverCol(c)}
                onMouseLeave={() => setHoverCol(null)}
                className={`flex flex-col items-center gap-1 sm:gap-2 rounded-xl px-0.5 py-0.5 sm:px-1 sm:py-1 transition-colors ${canDrop ? 'cursor-pointer hover:bg-lcd/5' : ''}`}
              >
                {Array.from({ length: 6 }).map((_, r) => {
                  const cell = grid[r][c];
                  const isWin = isWinCell(r, c);
                  const landingRow = 6 - columns[c].size - 1;
                  const isGhost = hoverCol === c && r === landingRow && cell === null && phase === 'playing' && !disabled;
                  const discColor = cell === 0 ? '#9BBC0F' : cell === 1 ? '#E6ECE8' : isGhost ? (isP1 ? '#9BBC0F' : '#E6ECE8') : '#121619';
                  return (
                    <div
                      key={`${r}-${c}`}
                      className="w-full max-w-[38px] sm:max-w-[48px] aspect-square rounded-full flex items-center justify-center transition-all"
                      style={{
                        background: cell === null && !isGhost ? '#121619' : discColor,
                        border: isWin
                          ? '3px solid #B2D419'
                          : cell !== null
                            ? `2px solid ${cell === 0 ? '#566B06' : '#8E9AA2'}`
                            : isGhost
                              ? `2px dashed ${discColor}`
                              : '1.5px solid #2A3238',
                        boxShadow: isWin
                          ? '0 0 16px rgba(155,188,15,0.5)'
                          : cell !== null
                            ? '0 3px 0 #07090B'
                            : 'inset 0 3px 5px rgba(0,0,0,0.5)',
                        opacity: isGhost ? 0.45 : 1,
                      }}
                    >
                      {(cell !== null || isGhost) && (
                        <Icon
                          name={cell === 0 || (isGhost && isP1) ? 'circleDot' : 'diamond'}
                          size={22}
                          strokeWidth={2.6}
                          className="opacity-70 w-4 h-4 sm:w-[22px] sm:h-[22px]"
                          style={{ color: '#0F1A0A' }}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      <div className="text-xs text-muted font-semibold flex items-center gap-4 flex-wrap justify-center">
        <span className="inline-flex items-center gap-2">
          <span className="text-lcd inline-flex items-center gap-1"><Icon name="circleDot" size={13} /> Green (P1)</span>
          <span>vs</span>
          <span className="text-chalk inline-flex items-center gap-1"><Icon name="diamond" size={13} /> Chalk (P2)</span>
        </span>
        <span>Click a column to drop · stacks are LIFO</span>
      </div>
    </div>
  );
}
