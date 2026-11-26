// client/src/pages/Lobby.jsx — Pre-Match Lobby & Series Configuration
import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getVersusGames } from '../engines/registry.js';
import { useAuth } from '../net/AuthContext.jsx';
import { getActiveRivalries, clearRivalry } from '../core/rivalryStorage.js';
import { Icon } from '../components/AppIcon.jsx';

export default function Lobby() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const versusGames = getVersusGames();
  const preselectedGame = location.state?.selectedGame;
  const preselectedRival = location.state?.rival;
  const requestedOpponent = location.state?.opponentType;
  const initialOpponent =
    requestedOpponent === 'local' || requestedOpponent === 'bot'
      ? requestedOpponent
      : preselectedRival
        ? 'local'
        : 'bot';

  const [opponentType, setOpponentType] = useState(initialOpponent); // 'bot' or 'local'
  const [botDifficulty, setBotDifficulty] = useState('medium'); // 'easy', 'medium', 'hard'
  const [format, setFormat] = useState(1); // 1 (Single match), 2, 3, 5
  const [titleMode, setTitleMode] = useState(Boolean(location.state?.titleMode));
  const [rivalName, setRivalName] = useState(preselectedRival || '');
  const [selectedGames, setSelectedGames] = useState(
    preselectedGame && versusGames.some((g) => g.id === preselectedGame)
      ? [preselectedGame]
      : ['tic-tac-toe']
  );

  // Active Rivalry Grudges & Titles
  const [rivalries, setRivalries] = useState(() => getActiveRivalries());

  useEffect(() => {
    setRivalries(getActiveRivalries());
  }, [user]);

  const currentName = user?.username || 'Player 1';
  // Grudge where current user is the loser
  const activeGrudge = rivalries.find(
    (r) =>
      r.loserName?.toLowerCase() === currentName.toLowerCase() ||
      r.loserId === user?._id ||
      r.loserName?.toLowerCase() === 'player 1' ||
      r.loserName?.toLowerCase() === 'challenger'
  );
  // Title where current user is the reigning winner
  const reigningTitle = rivalries.find(
    (r) =>
      r.winnerName?.toLowerCase() === currentName.toLowerCase() ||
      r.winnerId === user?._id
  );

  const handleRevengeChallenge = (record) => {
    if (!record) return;
    const opponentLower = (record.winnerName || '').toLowerCase();
    if (opponentLower.includes('bot') || opponentLower.includes('roborival')) {
      setOpponentType('bot');
      if (opponentLower.includes('easy')) setBotDifficulty('easy');
      else if (opponentLower.includes('hard')) setBotDifficulty('hard');
      else setBotDifficulty('medium');
    } else {
      setOpponentType('local');
    }

    const matchedGame = versusGames.find(
      (g) => g.name.toLowerCase() === (record.gameName || '').toLowerCase()
    );
    if (matchedGame) {
      setSelectedGames([matchedGame.id]);
    }
    setTitleMode(true);
  };

  const handleDismissGrudge = (id) => {
    clearRivalry(id);
    setRivalries(getActiveRivalries());
  };

  const handleSelectOpponentType = (type) => {
    setOpponentType(type);
    if (type === 'bot') {
      setTitleMode(false); // Bot matches never stake titles
    }
  };

  const toggleGame = (id) => {
    setSelectedGames((prev) => {
      if (prev.includes(id)) {
        if (prev.length === 1) return prev; // Keep at least one
        return prev.filter((g) => g !== id);
      }
      return [...prev, id];
    });
  };

  const handleStartMatch = () => {
    const isBot = opponentType === 'bot';
    const effectiveTitleMode = isBot ? false : titleMode;

    const p1 = { id: user?._id || 'p1', username: user?.username || 'Player 1' };
    const p2 = isBot
      ? {
          id: `bot_${botDifficulty}`,
          username: `RoboRival ${botDifficulty.toUpperCase()}`,
          isBot: true,
          botDifficulty,
        }
      : {
          id: rivalName ? `rival_${rivalName.toLowerCase().replace(/\s+/g, '_')}` : 'p2_local',
          username: rivalName ? `${rivalName} (Local)` : 'Player 2 (Local)',
        };

    navigate('/play', {
      state: {
        format,
        titleMode: effectiveTitleMode,
        games: selectedGames,
        players: [p1, p2],
      },
    });
  };

  return (
    <div className="space-y-6 view-enter max-w-[1000px]">
      <div>
        <h2 className="text-2xl sm:text-4xl text-chalk">1v1 Battle Lobby</h2>
        <p className="text-sm text-muted mt-2">
          Choose a local 2-player table or a match against the computer. Solo puzzles (2048 &amp; Sudoku) are available from the game shelf.
        </p>
      </div>

      {/* Active Rivalry Grudge */}
      {activeGrudge && (
        <div className="slate-slab p-6 flex flex-wrap items-center justify-between gap-5" style={{ borderColor: '#E6ECE8' }}>
          <div>
            <span className="badge mb-2 inline-flex items-center gap-1.5">
              <Icon name="skull" size={13} /> Crushed Title Active · 7 Days
            </span>
            <div className="font-display text-xl font-bold text-chalk uppercase">
              You were crushed by <span className="text-chalk">{activeGrudge.winnerName}</span>
            </div>
            <p className="text-sm text-muted mt-1">
              Conquered in <strong className="text-lcd">{activeGrudge.gameName}</strong> ({activeGrudge.score}). Settle the grudge to reclaim your honor!
            </p>
          </div>
          <div className="flex gap-2 items-center">
            <button onClick={() => handleRevengeChallenge(activeGrudge)} className="keycap-green inline-flex items-center gap-1.5 px-5 py-3 text-xs uppercase">
              <Icon name="swords" size={14} /> Reclaim Title
            </button>
            <button onClick={() => handleDismissGrudge(activeGrudge.id)} className="keycap-mini w-9 h-9 flex items-center justify-center" title="Dismiss grudge notice" aria-label="Dismiss grudge notice">
              <Icon name="x" size={14} />
            </button>
          </div>
        </div>
      )}

      {/* Reigning Champion Title */}
      {reigningTitle && !activeGrudge && (
        <div className="slate-slab p-6 flex flex-wrap items-center justify-between gap-5" style={{ borderColor: '#9BBC0F' }}>
          <div>
            <span className="badge badge-gold mb-2 inline-flex items-center gap-1.5">
              <Icon name="crown" size={13} /> Reigning Title Champion
            </span>
            <div className="font-display text-xl font-bold text-chalk uppercase">
              You crushed <span className="text-lcd">{reigningTitle.loserName}</span>
            </div>
            <p className="text-sm text-muted mt-1">
              Conquered in <strong className="text-lcd">{reigningTitle.gameName}</strong> ({reigningTitle.score}). Title active for 7 days.
            </p>
          </div>
          <button onClick={() => handleRevengeChallenge(reigningTitle)} className="keycap-green inline-flex items-center gap-1.5 px-5 py-3 text-xs uppercase">
            <Icon name="swords" size={14} /> Defend Title Again
          </button>
        </div>
      )}

      {/* 1. Opponent Mode */}
      <section className="slate-slab p-4 sm:p-6">
        <h3 className="text-lcd mb-4 text-lg">1. Select Opponent Mode</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            { id: 'local', icon: 'users', label: '2 Player (Local)' },
            { id: 'bot', icon: 'bot', label: 'Play vs Computer' },
          ].map((opt) => (
            <button
              key={opt.id}
              onClick={() => handleSelectOpponentType(opt.id)}
              className={`${opponentType === opt.id ? 'keycap-green' : 'keycap-dark'} inline-flex items-center justify-center gap-2 py-4 px-3 text-sm uppercase`}
            >
              <Icon name={opt.icon} size={18} />
              <span>{opt.label}</span>
            </button>
          ))}
        </div>

        {opponentType === 'bot' && (
          <div className="mt-5 flex items-center gap-2 flex-wrap">
            <span className="font-pixel text-[10px] font-bold uppercase text-muted mr-1">Computer Difficulty</span>
            {['easy', 'medium', 'hard'].map((lvl) => (
              <button key={lvl} onClick={() => setBotDifficulty(lvl)} className={`mode-pill ${botDifficulty === lvl ? 'active' : ''}`}>
                {lvl}
              </button>
            ))}
          </div>
        )}

        {opponentType === 'local' && (
          <div className="mt-5 flex items-center gap-3 flex-wrap">
            <label htmlFor="local-rival-name" className="font-pixel text-[10px] font-bold uppercase text-muted">Player 2 name</label>
            <input
              id="local-rival-name"
              type="text"
              value={rivalName}
              onChange={(e) => setRivalName(e.target.value)}
              placeholder="Player 2"
              className="ledger-input max-w-[240px] text-left text-sm normal-case"
            />
          </div>
        )}
      </section>

      {/* 2. Format & Stake */}
      <section className="slate-slab p-4 sm:p-6">
        <h3 className="text-lcd mb-4 text-lg">2. Format &amp; Stake Mode</h3>
        <div className="flex gap-8 flex-wrap">
          <div>
            <div className="font-pixel text-[10px] font-bold uppercase text-muted mb-2">Series Length</div>
            <div className="flex gap-2 flex-wrap">
              {[1, 2, 3, 5].map((num) => (
                <button key={num} onClick={() => setFormat(num)} className={`mode-pill ${format === num ? 'active' : ''}`}>
                  {num === 1 ? 'Single Match' : `Best of ${num}`}{num === 2 ? ' · Sudden Death' : ''}
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="font-pixel text-[10px] font-bold uppercase text-muted mb-2">Rivalry Title</div>
            {opponentType === 'bot' ? (
              <div className="px-4 py-2.5 rounded-lg bg-well border border-hairline text-xs text-muted font-semibold inline-flex items-center gap-2">
                <Icon name="shield" size={14} /> Computer Practice (titles disabled against bots)
              </div>
            ) : (
              <button onClick={() => setTitleMode(!titleMode)} className={`${titleMode ? 'keycap-green' : 'keycap-dark'} inline-flex items-center gap-2 px-4 py-2.5 text-xs uppercase`}>
                <Icon name={titleMode ? 'trophy' : 'shield'} size={14} />
                <span>{titleMode ? 'Title Stake ON · 7-Day Badge' : 'Friendly · No Title Staked'}</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 3. Games Pool */}
      <section className="slate-slab p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-lcd text-lg">3. 1v1 Battle Games Pool</h3>
            <span className="text-xs text-muted">Selected games play in order across the series.</span>
          </div>
          <button onClick={() => setSelectedGames(versusGames.map((g) => g.id))} className="keycap-mini px-3 py-2 text-xs uppercase">
            Select All 1v1
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {versusGames.map((g) => {
            const isSelected = selectedGames.includes(g.id);
            return (
              <div
                key={g.id}
                onClick={() => toggleGame(g.id)}
                className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${
                  isSelected ? 'border-lcd bg-lcd-tint' : 'border-hairline bg-well hover:border-highlight'
                }`}
              >
                <Icon name={g.icon} size={24} className={`shrink-0 ${isSelected ? 'text-lcd' : 'text-chalk'}`} />
                <div className="min-w-0">
                  <div className={`font-display text-sm font-bold uppercase truncate ${isSelected ? 'text-lcd' : 'text-chalk'}`}>{g.name}</div>
                  <div className="font-pixel text-[10px] font-bold text-muted uppercase">{g.format}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="flex justify-center sm:justify-end">
        <button onClick={handleStartMatch} className="keycap-green inline-flex items-center gap-2 px-6 sm:px-10 py-3 sm:py-4 text-sm sm:text-base uppercase">
          Start Battle <Icon name="arrowRight" size={16} />
        </button>
      </div>
    </div>
  );
}
