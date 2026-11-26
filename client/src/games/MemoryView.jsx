// Gameberry — Memory card flip deck with real 3D card physics.
import React, { useEffect, useRef } from 'react';
import { Icon, iconLabel } from '../components/AppIcon.jsx';

export default function MemoryView({ state, onAction, disabled = false }) {
  const { deck, cardMap, streakMap, currentPlayer, phase, lockUntilMismatchResolved, size } = state;
  const resolveTimerRef = useRef(null);

  // Auto-resolve mismatch after brief preview. The timeout is owned by this
  // effect so it is cleared on lock change and on unmount.
  useEffect(() => {
    if (!lockUntilMismatchResolved) return undefined;
    const timer = setTimeout(() => {
      onAction({ type: 'resolveMismatch' });
      resolveTimerRef.current = null;
    }, 900);
    resolveTimerRef.current = timer;
    return () => {
      clearTimeout(timer);
      if (resolveTimerRef.current === timer) resolveTimerRef.current = null;
    };
  }, [lockUntilMismatchResolved, onAction]);

  const streak = streakMap.get(currentPlayer) || 0;
  const isP1 = currentPlayer === 0;

  const clearResolveTimer = () => {
    if (resolveTimerRef.current) {
      clearTimeout(resolveTimerRef.current);
      resolveTimerRef.current = null;
    }
  };

  const handleCardClick = (idx) => {
    if (disabled || phase !== 'playing') return;
    // A click during the mismatch preview resolves it, not a rejected flip.
    if (lockUntilMismatchResolved) {
      clearResolveTimer();
      const previewCard = cardMap.get(idx);
      if (previewCard && previewCard.isFlipped && !previewCard.isMatched) {
        onAction({ type: 'resolveMismatch' });
      } else {
        onAction({ type: 'flip', index: idx });
      }
      return;
    }
    const card = cardMap.get(idx);
    if (!card || card.isFlipped || card.isMatched) return;
    onAction({ type: 'flip', index: idx });
  };

  return (
    <div className="flex flex-col items-center gap-4 w-full">
      <div className="flex gap-3 items-center flex-wrap justify-center">
        <span className={`badge ${isP1 ? 'badge-blue' : ''}`}>
          {phase === 'playing' ? (isP1 ? 'P1 · GREEN TURN' : 'P2 · CHALK TURN') : 'DECK RESOLVED'}
        </span>
        {streak > 1 && <span className="badge badge-gold">{streak}× MATCH STREAK</span>}
        {lockUntilMismatchResolved && (
          <button
            onClick={() => { clearResolveTimer(); onAction({ type: 'resolveMismatch' }); }}
            className="font-pixel text-[11px] font-bold text-lcd bg-lcd-tint border border-lcd/50 rounded-lg px-3 py-1.5 cursor-pointer"
          >
            <span className="inline-flex items-center gap-1.5">
              MISMATCH · TAP ANY CARD TO CONTINUE <Icon name="arrowRight" size={13} />
            </span>
          </button>
        )}
      </div>

      <div className="board-well p-4 w-full" style={{ maxWidth: size >= 6 ? 560 : 420 }}>
        <div
          className="grid gap-2 sm:gap-3 w-full"
          style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
        >
          {deck.map((_, idx) => {
            const card = cardMap.get(idx);
            if (!card) return null;
            const isFlipped = card.isFlipped || card.isMatched;
            return (
              <button
                key={idx}
                onClick={() => handleCardClick(idx)}
                disabled={disabled || card.isMatched}
                className={`card-3d aspect-square w-full focus:outline-none ${isFlipped ? 'is-flipped' : ''} ${card.isMatched ? 'is-matched' : ''}`}
                aria-label={isFlipped ? `Card ${idx + 1}: ${iconLabel(card.face)}` : `Hidden card ${idx + 1}`}
              >
                <div className="card-3d-inner">
                  <div className="card-face bg-chassis border border-[#2E3840] hover:border-lcd shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
                    <span className="w-3 h-3 rounded-sm border-2 border-lcd/65 inline-block" />
                  </div>
                  <div className={`card-face card-back border-2 border-lcd ${card.isMatched ? 'bg-lcd-tint shadow-[0_0_14px_rgba(155,188,15,0.2)]' : 'bg-elevated'}`}>
                    <Icon name={card.face} size={34} strokeWidth={2} className="text-lcd select-none w-5 h-5 sm:w-[34px] sm:h-[34px]" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
