// Gameberry — game shelf cartridge.
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../net/AuthContext.jsx';
import { TableArt } from './TableArt.jsx';
import { Icon } from './AppIcon.jsx';

export default function GameCard({ game }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isSolo = game.modeType === 'solo';

  const handleSelect = () => {
    if (isSolo) {
      navigate(`/play/${game.id}`, {
        state: {
          format: 1,
          titleMode: false,
          games: [game.id],
          players: [{ id: user?._id || 'p1', username: user?.username || 'Player 1' }],
          isSolo: true,
        },
      });
    } else {
      navigate('/lobby', { state: { selectedGame: game.id } });
    }
  };

  return (
    <div
      className="slate-slab p-4 flex flex-col justify-between cursor-pointer hover:-translate-y-1 hover:border-lcd transition-all group"
      onClick={handleSelect}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') handleSelect(); }}
    >
      <div>
        <div className="w-full h-28 rounded-xl bg-well border border-hairline group-hover:border-lcd/60 p-2 mb-3.5 flex items-center justify-center transition-colors">
          <TableArt gameId={game.id} />
        </div>
        <div className="flex items-center justify-between gap-2 mb-1">
          <h3 className="font-display text-lg font-bold text-chalk group-hover:text-lcd transition-colors uppercase leading-tight">
            {game.name}
          </h3>
        </div>
        <p className="text-xs text-muted leading-relaxed line-clamp-2 mb-4">{game.description}</p>
      </div>
      <div className="pt-3 border-t border-hairline flex items-center justify-between">
        <span className="font-mono-tab text-[11px] font-extrabold text-lcd bg-lcd-tint px-2 py-0.5 rounded border border-lcd/40">
          {isSolo ? 'SOLO TABLE' : '1V1 TABLE'}
        </span>
        <span className="font-pixel text-[11px] font-bold text-chalk group-hover:text-lcd inline-flex items-center gap-1.5">
          PLAY <Icon name="arrowRight" size={13} className="group-hover:translate-x-0.5 transition-transform" />
        </span>
      </div>
    </div>
  );
}
