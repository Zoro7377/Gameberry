import React from 'react';
import { useNavigate } from 'react-router-dom';
import { TABLE_COPY, TABLE_ORDER } from '../content/tableCopy.js';
import { Icon, hasIcon, iconLabel } from './AppIcon.jsx';

export default function HowToPlay({ open, onClose }) {
  const navigate = useNavigate();
  if (!open) return null;

  const openTable = (id) => {
    onClose();
    const game = TABLE_COPY[id];
    if (id === '2048' || id === 'sudoku' || id === 'speed-sudoku') navigate(`/play/${id}`);
    else navigate('/lobby', { state: { selectedGame: id } });
    return game;
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
      role="presentation"
    >
      <div className="slate-slab w-full max-w-2xl p-6 sm:p-8 max-h-[88vh] overflow-y-auto view-enter">
        <div className="flex items-center justify-between pb-4 mb-5 border-b border-hairline">
          <div>
            <span className="font-pixel text-[10px] font-bold uppercase tracking-widest text-lcd">GAMEBERRY HOUSE MANUAL</span>
            <h2 className="font-display text-2xl font-bold text-chalk mt-0.5 uppercase">All Seven Gameberry Rules</h2>
          </div>
          <button onClick={onClose} className="keycap-mini w-9 h-9 flex items-center justify-center text-sm font-bold" aria-label="Close Manual">
            <Icon name="x" size={16} />
          </button>
        </div>
        <div className="space-y-4">
          {TABLE_ORDER.map((id) => {
            const table = TABLE_COPY[id];
            return (
              <div key={id} className="bg-obsidian border border-hairline rounded-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-display text-lg font-bold text-chalk uppercase">{table.title}</h3>
                  <button onClick={() => openTable(id)} className="keycap-green px-3 py-1 text-xs uppercase">Open Table</button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {table.rules.map((rule) => (
                    <div key={rule.heading} className="bg-chassis border border-hairline rounded-lg p-3">
                      <div className="font-pixel text-[10px] font-bold text-lcd uppercase tracking-wider">{rule.heading}</div>
                      <p className="text-xs text-muted mt-1.5 leading-relaxed">{rule.copy}</p>
                      <div className="mt-2 font-mono-tab text-[11px] font-extrabold text-lcd bg-lcd-tint border border-lcd/40 rounded px-1.5 py-0.5 inline-flex items-center gap-1.5">
                        {hasIcon(rule.stamp) ? (
                          <>
                            <Icon name={rule.stamp} size={13} />
                            <span>{iconLabel(rule.stamp)}</span>
                          </>
                        ) : rule.stamp}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
