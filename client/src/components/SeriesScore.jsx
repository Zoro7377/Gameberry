// Gameberry — LCD series scoreboard with tactile win pips.
import React from 'react';
import { Icon } from './AppIcon.jsx';

export default function SeriesScore({ series, p1Name = 'Player 1', p2Name = 'Opponent', isSolo = false }) {
  if (!series) return null;

  if (isSolo || !p2Name) {
    return (
      <div className="w-full flex items-center justify-between gap-3 bg-well border border-hairline rounded-xl px-5 py-3.5 mb-5">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="font-display font-bold text-chalk uppercase truncate inline-flex items-center gap-2">
            <Icon name="user" size={16} className="text-lcd shrink-0" /> {p1Name}
          </span>
          <span className="badge badge-blue">Solo Mode</span>
        </div>
        <span className="badge badge-gold">Best Time / High Score</span>
      </div>
    );
  }

  const targetWins = series.format === 1 ? 1 : Math.floor(series.format / 2) + 1;
  const p1Wins = series.wins[0] || 0;
  const p2Wins = series.wins[1] || 0;

  return (
    <div className="w-full grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 sm:gap-4 bg-well border border-hairline rounded-xl px-4 sm:px-5 py-3 sm:py-3.5 mb-5">
      <div className="order-2 sm:order-none flex items-center justify-center sm:justify-start gap-3 min-w-0">
        <span className="font-display font-bold text-chalk uppercase truncate">{p1Name}</span>
        <div className="flex gap-1.5">
          {Array.from({ length: targetWins }).map((_, i) => (
            <span
              key={i}
              className="w-4 h-4 rounded-sm border-2 transition-all"
              style={{
                borderColor: i < p1Wins ? '#9BBC0F' : '#3A454D',
                background: i < p1Wins ? '#9BBC0F' : '#161B1F',
                boxShadow: i < p1Wins ? '0 0 8px rgba(155,188,15,0.55)' : 'none',
              }}
            />
          ))}
        </div>
      </div>

      <div className="order-1 sm:order-none text-center">
        <span className={`badge inline-flex items-center gap-1.5 ${series.titleMode ? 'badge-gold' : ''}`}>
          <Icon name={series.titleMode ? 'trophy' : 'swords'} size={13} />
          <span>
            {series.titleMode ? 'Title Stake' : 'Versus'} ·{' '}
            {series.format === 1 ? 'Single Match' : `Best of ${series.format}${series.format === 2 ? ' · Sudden Death' : ''}`}
          </span>
        </span>
        <div className="font-pixel text-[10px] font-bold text-muted mt-1">Round {series.round + 1}</div>
      </div>

      <div className="order-3 sm:order-none flex items-center justify-center sm:justify-end gap-3 min-w-0">
        <div className="flex gap-1.5">
          {Array.from({ length: targetWins }).map((_, i) => (
            <span
              key={i}
              className="w-4 h-4 rounded-sm border-2 transition-all"
              style={{
                borderColor: i < p2Wins ? '#E6ECE8' : '#3A454D',
                background: i < p2Wins ? '#E6ECE8' : '#161B1F',
                boxShadow: i < p2Wins ? '0 0 8px rgba(230,236,232,0.45)' : 'none',
              }}
            />
          ))}
        </div>
        <span className="font-display font-bold text-chalk uppercase truncate">{p2Name}</span>
      </div>
    </div>
  );
}
