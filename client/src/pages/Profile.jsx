// Gameberry — Player record hardware dossier.
import React, { useState, useEffect } from 'react';
import { useAuth } from '../net/AuthContext.jsx';
import Badge from '../components/Badge.jsx';
import api from '../net/api.js';
import { getActiveRivalries } from '../core/rivalryStorage.js';
import { getMatchHistory, clearMatchHistory } from '../core/matchHistoryStorage.js';
import { getPersonalBests, getAllConfiguredGames } from '../core/personalBestStorage.js';
import { EmblemArt } from '../components/TableArt.jsx';
import { EMBLEMS, TABLE_ORDER } from '../content/tableCopy.js';
import { Icon } from '../components/AppIcon.jsx';

function formatMatchTime(timestamp) {
  if (!timestamp) return 'Just now';
  try {
    return new Date(timestamp).toLocaleDateString(undefined, {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
    });
  } catch (e) {
    return 'Recently';
  }
}

const EMBLEM_KEY = 'gameberry_emblem';
const LEGACY_EMBLEM_KEY = 'tabletop3310_emblem';

export default function Profile() {
  const { user, login, register, logout } = useAuth();
  const [titles, setTitles] = useState([]);
  const [matchHistory, setMatchHistory] = useState([]);
  const [personalBests, setPersonalBests] = useState({});
  const [loading, setLoading] = useState(true);
  const [profileErrors, setProfileErrors] = useState({ titles: false, matches: false });
  const [emblemId, setEmblemId] = useState(() => localStorage.getItem(EMBLEM_KEY) || localStorage.getItem(LEGACY_EMBLEM_KEY) || 'snake');

  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [authUsername, setAuthUsername] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    if (!user) {
      setLoading(true);
      return;
    }
    setPersonalBests(getPersonalBests());
    if (user.isGuest || !user._id) {
      setTitles(getActiveRivalries());
      setMatchHistory(getMatchHistory());
      setProfileErrors({ titles: false, matches: false });
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    Promise.allSettled([
      api.get(`/titles/${user._id}`),
      api.get(`/matches?userId=${user._id}`),
    ]).then(([titleRes, matchRes]) => {
      if (!active) return;
      const titlesFailed = titleRes.status === 'rejected';
      const matchesFailed = matchRes.status === 'rejected';
      setProfileErrors({ titles: titlesFailed, matches: matchesFailed });
      setTitles(titlesFailed ? [] : titleRes.value?.titles || []);
      if (matchesFailed) {
        setMatchHistory([]);
      } else {
        const serverList = (matchRes.value?.matches || []).map((m) => {
          const players = m.players || [];
          const meId = user._id;
          const opponent = players.find((p) => String(p.id ?? p.userId) !== String(meId));
          const rawWinner = m.winnerId ?? (typeof m.winner === 'string' ? m.winner : m.winner?._id);
          const firstGame = m.games?.[0];
          return {
            id: m._id || m.id,
            gameName:
              (typeof firstGame === 'string' ? firstGame : firstGame?.game) ||
              m.rounds?.[0]?.gameId || '1v1 Arena',
            opponentName: opponent?.username || 'Opponent',
            opponentType: m.mode === 'bot' ? 'bot' : 'human',
            isTitleMatch: Boolean(m.titleMode),
            won: rawWinner != null && String(rawWinner) === String(meId),
            score: Array.isArray(m.finalScore)
              ? `${m.finalScore[0]} - ${m.finalScore[1]}`
              : m.seriesScore || '1 - 0',
            playedAt: new Date(m.createdAt || m.completedAt || Date.now()).getTime(),
          };
        });
        serverList.sort((a, b) => (b.playedAt || 0) - (a.playedAt || 0));
        setMatchHistory(serverList);
      }
    }).catch(() => {
      if (!active) return;
      setProfileErrors({ titles: true, matches: true });
      setTitles([]);
      setMatchHistory([]);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [user]);

  const handleClearHistory = () => {
    if (window.confirm('Clear your local match history?')) {
      clearMatchHistory();
      setMatchHistory([]);
    }
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      if (isRegistering) await register(authUsername, authPassword);
      else await login(authUsername, authPassword);
      setShowAuthModal(false);
    } catch (err) {
      setAuthError(err.message || 'Authentication failed');
    }
  };

  const selectEmblem = (id) => {
    setEmblemId(id);
    localStorage.setItem(EMBLEM_KEY, id);
  };

  const versusHistory = matchHistory.filter((m) => m.opponentType !== 'solo');
  const hasLocalHistory = matchHistory.length > 0;
  const winCount = hasLocalHistory ? versusHistory.filter((m) => m.won).length : user?.wins || 0;
  const lossCount = hasLocalHistory ? versusHistory.filter((m) => !m.won).length : user?.losses || 0;
  const total = winCount + lossCount;
  const winRate = total > 0 ? Math.round((winCount / total) * 100) : 0;

  const userId = user?._id || user?.id;
  const isTitleWonByUser = (t) => {
    if (!t) return false;
    const rawWinnerId = t.winnerId ?? (typeof t.winner === 'string' ? t.winner : t.winner?._id);
    if (rawWinnerId != null && userId != null && String(rawWinnerId) === String(userId)) return true;
    const winnerName = t.winnerName || t.winner?.username;
    return Boolean(winnerName && user?.username && winnerName.toLowerCase() === user.username.toLowerCase());
  };

  const configuredGames = getAllConfiguredGames();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start view-enter max-w-[1180px]">
      {/* Identity Dossier (4 Columns) */}
      <div className="lg:col-span-4 slate-slab p-6 space-y-6">
        <div className="text-center">
          <div className="w-20 h-20 mx-auto rounded-2xl overflow-hidden border-2 border-lcd shadow-[0_0_18px_rgba(155,188,15,0.2)] mb-4">
            <EmblemArt id={emblemId} className="w-full h-full" />
          </div>
          <label className="block font-pixel text-[10px] font-bold uppercase tracking-wider text-lcd mb-1.5">
            Player Callsign
          </label>
          <input
            type="text"
            value={user?.username || 'Challenger'}
            readOnly
            maxLength={18}
            className="ledger-input focus:border-lcd"
          />
          <div className="flex gap-2 justify-center mt-3 flex-wrap">
            <span className="badge badge-blue">{user?.isGuest ? 'Guest Account' : 'Verified Member'}</span>
            <span className="badge badge-gold">Win Rate: {winRate}%</span>
          </div>
          <div className="mt-4">
            {user?.isGuest ? (
              <button onClick={() => setShowAuthModal(true)} className="keycap-green w-full py-3 text-sm uppercase">
                Save / Register Account
              </button>
            ) : (
              <button onClick={logout} className="keycap-dark w-full py-3 text-sm uppercase">Log Out</button>
            )}
          </div>
        </div>

        <div>
          <div className="font-pixel text-[10px] font-bold uppercase tracking-wider text-muted mb-2.5">Hardware Emblem</div>
          <div className="grid grid-cols-3 gap-2.5">
            {EMBLEMS.map((em) => (
              <button
                key={em.id}
                onClick={() => selectEmblem(em.id)}
                title={em.label}
                className={`p-1.5 rounded-xl border-2 transition-all cursor-pointer ${
                  emblemId === em.id
                    ? 'border-lcd bg-lcd-tint scale-105'
                    : 'border-hairline bg-well opacity-75 hover:opacity-100'
                }`}
              >
                <div className="aspect-square rounded-lg overflow-hidden">
                  <EmblemArt id={em.id} className="w-full h-full" />
                </div>
              </button>
            ))}
          </div>
        </div>

        {matchHistory.length > 0 && (
          <button onClick={handleClearHistory} className="w-full py-2.5 px-4 rounded-xl bg-well hover:bg-elevated border border-hairline text-xs font-bold uppercase text-muted hover:text-chalk transition-colors cursor-pointer">
            Clear Local History
          </button>
        )}
      </div>

      {/* Performance Ledger (8 Columns) */}
      <div className="lg:col-span-8 space-y-6">
        <div className="grid grid-cols-3 gap-4">
          <div className="slate-slab p-5">
            <span className="font-pixel text-[10px] font-bold uppercase tracking-wider text-muted">Matches Won</span>
            <div className="font-mono-tab text-3xl font-extrabold text-lcd mt-1">{winCount}</div>
          </div>
          <div className="slate-slab p-5">
            <span className="font-pixel text-[10px] font-bold uppercase tracking-wider text-muted">Matches Lost</span>
            <div className="font-mono-tab text-3xl font-extrabold text-chalk mt-1">{lossCount}</div>
          </div>
          <div className="slate-slab p-5">
            <span className="font-pixel text-[10px] font-bold uppercase tracking-wider text-muted">Win Rate</span>
            <div className="font-mono-tab text-3xl font-extrabold text-lcd mt-1">{winRate}%</div>
          </div>
        </div>

        {/* Personal Bests */}
        <div className="slate-slab overflow-hidden">
          <div className="px-6 py-4 border-b border-hairline flex items-center justify-between bg-well/60">
            <h2 className="font-display text-xl font-bold text-chalk uppercase">Personal Best Records</h2>
            <span className="font-pixel text-[10px] font-bold text-lcd uppercase">Stored Locally</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-hairline">
            {TABLE_ORDER.map((gId) => {
              const conf = configuredGames[gId];
              if (!conf) return null;
              const best = personalBests[gId];
              const hasRecord = best && best.bestValue !== null;
              return (
                <div key={gId} className="bg-chassis p-4 flex items-center gap-3" style={{ borderLeft: hasRecord ? '4px solid #9BBC0F' : '4px solid #2A3238' }}>
                  <Icon name={conf.icon} size={24} className="shrink-0 text-lcd" />
                  <div className="flex-1 min-w-0">
                    <div className="font-display text-base font-bold text-chalk uppercase truncate">{conf.name}</div>
                    <div className="text-[11px] text-muted uppercase font-semibold">
                      {conf.type === 'score' ? 'High Score' : conf.type === 'time' ? 'Fastest Clear' : 'Best Streak'}
                    </div>
                    <div className={`font-mono-tab text-lg font-extrabold mt-0.5 ${hasRecord ? 'text-lcd' : 'text-muted'}`}>
                      {hasRecord ? best.display : 'No record yet'}
                    </div>
                    {hasRecord && best.achievedAt && (
                      <div className="text-[11px] text-muted mt-0.5">Achieved: {formatMatchTime(best.achievedAt)}</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Rivalry Titles */}
        <div className="slate-slab overflow-hidden">
          <div className="px-6 py-4 border-b border-hairline flex items-center justify-between bg-well/60">
            <h2 className="font-display text-xl font-bold text-chalk uppercase">Active 7-Day Rivalry Titles</h2>
            <span className="font-pixel text-[10px] font-bold text-lcd uppercase">{titles.length} Held</span>
          </div>
          {titles.length === 0 ? (
            <div className="p-8 text-center">
              <div className="mb-2 text-lcd"><Icon name="shield" size={32} /></div>
              <div className="font-display text-lg font-bold text-chalk uppercase">
                {loading ? 'Loading titles…' : profileErrors.titles ? 'Titles could not be loaded' : 'No active 7-day titles'}
              </div>
              <p className="text-xs text-muted mt-1">
                {profileErrors.titles
                  ? 'Please try again when the server is available.'
                  : 'Challenge a local rival in the Lobby with Title Stake ON to hold bragging rights for 7 days.'}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-hairline">
              {titles.map((t) => (
                <div key={t.id || t._id} className="px-6 py-4">
                  <Badge title={t} type={isTitleWonByUser(t) ? 'winner' : 'loser'} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Match History */}
        <div className="slate-slab overflow-hidden">
          <div className="px-6 py-4 border-b border-hairline flex items-center justify-between bg-well/60">
            <h2 className="font-display text-xl font-bold text-chalk uppercase">Match History Feed</h2>
            <span className="font-pixel text-[10px] font-bold text-muted uppercase">
              {matchHistory.length} Records
            </span>
          </div>
          {matchHistory.length === 0 ? (
            <div className="p-8 text-center">
              <div className="mb-2 text-lcd"><Icon name="gamepad" size={32} /></div>
              <div className="font-display text-lg font-bold text-chalk uppercase">
                {loading ? 'Loading match history…' : profileErrors.matches ? 'History could not be loaded' : 'No matches played yet'}
              </div>
              <p className="text-xs text-muted mt-1">
                {profileErrors.matches
                  ? 'Please try again when the server is available.'
                  : 'Play any Solo puzzle or 1v1 battle to build your match history.'}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-hairline">
              {matchHistory.map((m) => {
                const isWon = m.won;
                const isSolo = m.opponentType === 'solo';
                return (
                  <div key={m.id} className="px-6 py-4 flex flex-wrap items-center justify-between gap-4 hover:bg-elevated/60 transition-colors" style={{ borderLeft: isWon ? '4px solid #9BBC0F' : isSolo ? '4px solid #3A454D' : '4px solid #E6ECE8' }}>
                    <div className="flex items-center gap-3">
                      <span className={`font-pixel text-[10px] font-bold uppercase px-2 py-1 rounded border ${
                        isWon
                          ? 'bg-lcd-tint text-lcd border-lcd/40'
                          : isSolo
                            ? 'bg-elevated text-chalk border-hairline'
                            : 'bg-well text-muted border-hairline'
                      }`}>
                        {isWon ? 'Victory' : isSolo ? 'Completed' : 'Defeat'}
                      </span>
                      <div>
                        <div className="font-display text-base font-bold text-chalk uppercase">
                          {m.gameName}
                          <span className="text-xs font-semibold text-muted ml-2 normal-case">vs {m.opponentName}</span>
                        </div>
                        <div className="text-[11px] text-muted flex gap-2 flex-wrap mt-0.5">
                          <span>Mode: {m.opponentType === 'bot' ? 'Bot Practice' : m.isTitleMatch ? '7-Day Title Match' : isSolo ? 'Solo Puzzle' : 'Friendly 1v1'}</span>
                          {m.score && <span>· Score: {m.score}</span>}
                        </div>
                      </div>
                    </div>
                    <div className="font-mono-tab text-xs font-bold text-muted">{formatMatchTime(m.playedAt)}</div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Auth Modal */}
      {showAuthModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={(e) => { if (e.target === e.currentTarget) setShowAuthModal(false); }}
          role="presentation"
        >
          <div className="slate-slab w-full max-w-[400px] p-5 sm:p-7">
            <h3 className="text-lcd mb-4 text-xl">{isRegistering ? 'Register Account' : 'Log In'}</h3>
            {authError && <div className="text-sm font-bold text-chalk bg-well border border-hairline rounded-lg px-3 py-2 mb-3 inline-flex items-center gap-2"><Icon name="alert" size={15} /> {authError}</div>}
            <form onSubmit={handleAuthSubmit} className="flex flex-col gap-3">
              <input type="text" placeholder="Username" value={authUsername} onChange={(e) => setAuthUsername(e.target.value)} required className="ledger-input text-left" />
              <input type="password" placeholder="Password" value={authPassword} onChange={(e) => setAuthPassword(e.target.value)} required className="ledger-input text-left" />
              <button type="submit" className="keycap-green w-full py-3 text-sm uppercase">{isRegistering ? 'Create Account' : 'Log In'}</button>
            </form>
            <button
              type="button"
              onClick={() => setIsRegistering(!isRegistering)}
              className="block mx-auto mt-4 text-sm font-bold text-lcd hover:text-chalk underline"
            >
              {isRegistering ? 'Already have an account? Log In' : 'Need an account? Register'}
            </button>
            <button onClick={() => setShowAuthModal(false)} className="keycap-dark w-full py-2.5 mt-4 text-xs uppercase">Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}
