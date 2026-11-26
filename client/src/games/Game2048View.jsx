// Gameberry — 2048 sliding-tile tray with LCD tier progression.
import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Icon } from '../components/AppIcon.jsx';

const TILE_CLASS = (value) => `t2048-${Math.min(value, 2048)}`;

export default function Game2048View({ state, onAction, disabled = false, keyboardEnabled = true }) {
  const { grid, score, phase } = state;
  const touchStartRef = useRef(null);

  useEffect(() => {
    if (!keyboardEnabled) return undefined;
    function handleKeyDown(e) {
      if (disabled) return;
      if (e.key === 'z' || e.key === 'Z') {
        e.preventDefault();
        onAction({ type: 'undo' });
        return;
      }
      if (phase !== 'playing') return;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        onAction({ type: 'move', dir: 'up' });
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        onAction({ type: 'move', dir: 'down' });
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        onAction({ type: 'move', dir: 'left' });
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        onAction({ type: 'move', dir: 'right' });
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [disabled, phase, onAction, keyboardEnabled]);

  const onTouchStart = (e) => {
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };
  const onTouchEnd = (e) => {
    if (!touchStartRef.current || disabled || phase !== 'playing') return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);
    if (Math.max(absX, absY) > 25) {
      if (absX > absY) onAction({ type: 'move', dir: dx > 0 ? 'right' : 'left' });
      else onAction({ type: 'move', dir: dy > 0 ? 'down' : 'up' });
    }
    touchStartRef.current = null;
  };

  return (
    <div
      className="flex flex-col items-center gap-4 w-full select-none"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div className="flex items-center gap-3">
        <span className="badge badge-gold font-mono-tab text-base px-4">LCD SCORE · {score}</span>
        <button
          onClick={() => onAction({ type: 'undo' })}
          disabled={disabled || !state.undoStack?.size}
          className="keycap-mini px-3 py-1.5 text-xs uppercase"
        >
          Undo
        </button>
      </div>

      <div className="board-well p-3 sm:p-4 w-full max-w-[420px] aspect-square">
        <div className="grid grid-cols-4 grid-rows-4 gap-2.5 w-full h-full">
          {grid.map((row, r) => row.map((tile, c) => (
            <div key={`${r}-${c}`} className="relative rounded-xl overflow-hidden">
              {tile && (
                <motion.div
                  key={tile.id}
                  layoutId={`tile-${tile.id}`}
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', damping: 20, stiffness: 300 }}
                  className={`absolute inset-0 flex items-center justify-center rounded-xl font-pixel font-bold ${TILE_CLASS(tile.value)}`}
                  style={{ fontSize: tile.value >= 1000 ? '1rem' : tile.value >= 128 ? '1.35rem' : '1.7rem' }}
                >
                  {tile.value}
                </motion.div>
              )}
            </div>
          )))}
        </div>
      </div>

      <div className="flex flex-col items-center gap-1.5">
        <button onClick={() => onAction({ type: 'move', dir: 'up' })} disabled={disabled || phase !== 'playing'} className="keycap-mini w-11 h-10 flex items-center justify-center" aria-label="Slide up">
          <Icon name="chevronUp" size={16} />
        </button>
        <div className="flex gap-1.5">
          <button onClick={() => onAction({ type: 'move', dir: 'left' })} disabled={disabled || phase !== 'playing'} className="keycap-mini w-11 h-10 flex items-center justify-center" aria-label="Slide left">
            <Icon name="chevronLeft" size={16} />
          </button>
          <button onClick={() => onAction({ type: 'move', dir: 'down' })} disabled={disabled || phase !== 'playing'} className="keycap-mini w-11 h-10 flex items-center justify-center" aria-label="Slide down">
            <Icon name="chevronDown" size={16} />
          </button>
          <button onClick={() => onAction({ type: 'move', dir: 'right' })} disabled={disabled || phase !== 'playing'} className="keycap-mini w-11 h-10 flex items-center justify-center" aria-label="Slide right">
            <Icon name="chevronRight" size={16} />
          </button>
        </div>
      </div>
      <p className="text-xs text-muted font-semibold text-center">Arrows / WASD to slide · swipe the tray on touch devices</p>
    </div>
  );
}
