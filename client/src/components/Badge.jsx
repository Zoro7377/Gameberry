// Gameberry — Interactive 7-Day Rivalry Title Cartridge.
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from './AppIcon.jsx';

function formatRemaining(ms) {
  if (ms <= 0) return 'Expired';
  const totalSec = Math.floor(ms / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  if (days > 0) return `${days}d ${hours}h remaining`;
  if (hours > 0) return `${hours}h ${minutes}m remaining`;
  return `${minutes}m ${seconds}s remaining`;
}

function formatDate(timestamp) {
  if (!timestamp) return 'Recent Match';
  try {
    return new Date(timestamp).toLocaleDateString(undefined, {
      month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit',
    });
  } catch (e) {
    return 'Recent Match';
  }
}

export default function Badge({ title, type, onRematch }) {
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(false);
  const [timeLeft, setTimeLeft] = useState(() => new Date(title.expiresAt).getTime() - Date.now());

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(new Date(title.expiresAt).getTime() - Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, [title.expiresAt]);

  const isVictor = type === 'winner';
  const opponentName = isVictor ? (title.loserName || 'Opponent') : (title.winnerName || 'Opponent');
  const titleDateStr = formatDate(title.createdAt || (title.expiresAt ? title.expiresAt - 7 * 86400000 : null));
  const expiryDateStr = formatDate(title.expiresAt);

  return (
    <div
      className="bg-well rounded-xl p-4 cursor-pointer border border-hairline hover:border-lcd transition-colors"
      style={{ borderLeft: isVictor ? '4px solid #9BBC0F' : '4px solid #E6ECE8' }}
      onClick={() => setExpanded(!expanded)}
    >
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3 min-w-0">
          <Icon
            name={isVictor ? 'trophy' : 'skull'}
            size={28}
            className={isVictor ? 'text-lcd shrink-0' : 'text-chalk shrink-0'}
          />
          <div className="min-w-0">
            <div className={`font-display text-lg font-bold uppercase ${isVictor ? 'text-lcd' : 'text-chalk'}`}>
              {isVictor ? `Conquered ${opponentName}` : `Crushed by ${opponentName}`}
            </div>
            <div className="text-xs text-muted font-semibold">
              Game: {title.gameName || '1v1 Arena'}{title.score ? ` · Score: ${title.score}` : ''}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); setExpanded(!expanded); }}
          className="keycap-mini inline-flex items-center gap-1.5 px-3 py-1.5 text-xs uppercase"
        >
          <Icon name={expanded ? 'chevronUp' : 'calendar'} size={14} />
          <span>{expanded ? 'Hide Date' : 'Title Date & Expiry'}</span>
          {!expanded && <Icon name="chevronDown" size={14} />}
        </button>
      </div>

      {expanded && (
        <div onClick={(e) => e.stopPropagation()} className="mt-3 pt-3 border-t border-dashed border-hairline flex flex-col gap-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div className="bg-chassis p-3 rounded-lg border border-hairline">
              <span className="font-pixel text-[10px] font-bold uppercase text-muted inline-flex items-center gap-1.5">
                <Icon name="calendar" size={12} /> Title Staked
              </span>
              <div className="font-mono-tab font-bold text-chalk mt-1">{titleDateStr}</div>
            </div>
            <div className="bg-chassis p-3 rounded-lg border border-hairline">
              <span className="font-pixel text-[10px] font-bold uppercase text-muted inline-flex items-center gap-1.5">
                <Icon name="hourglass" size={12} /> 7-Day Expiry
              </span>
              <div className={`font-mono-tab font-bold mt-1 ${isVictor ? 'text-lcd' : 'text-chalk'}`}>
                {formatRemaining(timeLeft)} ({expiryDateStr})
              </div>
            </div>
          </div>
          <div className="flex justify-end mt-1">
            <button
              onClick={() => {
                if (onRematch) onRematch(title);
                else navigate('/lobby', { state: { rival: opponentName, titleMode: true } });
              }}
              className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs uppercase ${isVictor ? 'keycap-green' : 'keycap-dark'}`}
            >
              <Icon name="swords" size={14} />
              <span>{isVictor ? 'Defend Title in Rematch' : 'Rematch to Reclaim Honor'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
