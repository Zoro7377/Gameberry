// Gameberry — matte-black hardware navigation slab.
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../net/AuthContext.jsx';
import { useSound } from '../audio/SoundContext.jsx';
import HowToPlay from './HowToPlay.jsx';

export default function Nav() {
  const { user, activePlayer, setActivePlayer } = useAuth();
  const { muted, toggleMute } = useSound();
  const location = useLocation();
  const [rulesOpen, setRulesOpen] = useState(false);

  const isGames = location.pathname === '/' || location.pathname === '/games' || location.pathname.startsWith('/play');
  const isRecord = location.pathname.startsWith('/profile');
  const isArena = location.pathname.startsWith('/lobby') || location.pathname.startsWith('/arena') || location.pathname === '/match';

  return (
    <>
      <header className="w-full mb-6 sm:mb-8">
        <div className="slate-slab px-3 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 sm:gap-4">
          {/* Geometric brand mark */}
          <Link to="/" className="w-full sm:w-auto flex items-center justify-center sm:justify-start gap-3.5 text-left group cursor-pointer focus:outline-none">
            <div className="w-10 h-10 rounded-xl badge-lcd flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <svg viewBox="0 0 36 36" className="w-5 h-5" fill="none">
                <rect x="6" y="6" width="10" height="10" fill="#0F1A0A" />
                <circle cx="25" cy="11" r="5" stroke="#0F1A0A" strokeWidth="2.8" />
                <path d="M7.5 21.5L14.5 28.5M14.5 21.5L7.5 28.5" stroke="#0F1A0A" strokeWidth="2.8" strokeLinecap="square" />
                <rect x="20" y="20" width="10" height="10" stroke="#0F1A0A" strokeWidth="2.8" />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-pixel text-lg sm:text-xl font-bold tracking-tight text-chalk leading-none">Gameberry</span>
              </div>
              <span className="text-[11px] font-semibold text-muted tracking-wide uppercase mt-1 block">Dark Chassis · Retro LCD Lounge</span>
            </div>
          </Link>

          {/* Centre editorial mode switcher */}
          <nav className="w-full sm:w-auto flex items-center justify-center gap-1.5 bg-well p-1.5 rounded-xl border border-hairline">
            <Link
              to="/"
              className={`flex-1 sm:flex-none text-center px-2 sm:px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${isGames || isArena ? 'bg-lcd text-ink shadow-[0_2px_0_#566B06]' : 'text-muted hover:text-chalk'}`}
            >
              Games
            </Link>
            <Link
              to="/profile"
              className={`flex-1 sm:flex-none text-center px-2 sm:px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${isRecord ? 'bg-lcd text-ink shadow-[0_2px_0_#566B06]' : 'text-muted hover:text-chalk'}`}
            >
              My Record
            </Link>
            <button
              onClick={() => setRulesOpen(true)}
              className="flex-1 sm:flex-none text-center px-2 sm:px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider text-muted hover:text-lcd transition-colors"
            >
              How to Play
            </button>
          </nav>

          {/* Right tactile controls */}
          <div className="w-full sm:w-auto flex items-center justify-center flex-wrap gap-2.5">
            <button
              onClick={() => setActivePlayer((p) => (p === 0 ? 1 : 0))}
              className="keycap-mini px-3 py-2 text-xs uppercase"
              title="Switch active pass-and-play device player"
            >
              {activePlayer === 0 ? 'P1 · X' : 'P2 · O'}
            </button>
            <Link to="/profile" className="keycap-mini px-3 py-2 text-xs uppercase max-w-[110px] sm:max-w-[150px] truncate" title="Open your player record">
              {user?.username || 'Profile'}
            </Link>
            <button
              onClick={toggleMute}
              className="keycap-dark px-3.5 py-2 flex items-center gap-2 text-xs font-bold tracking-wide"
              title={muted ? 'Unmute piezo audio' : 'Mute piezo audio'}
            >
              <span className={`w-2 h-2 rounded-sm inline-block ${muted ? 'bg-[#4A555E]' : 'bg-lcd shadow-[0_0_6px_#9BBC0F]'}`} />
              <span className={muted ? 'text-muted' : 'text-lcd'}>{muted ? 'SFX OFF' : 'SFX ON'}</span>
            </button>
          </div>
        </div>
      </header>
      <HowToPlay open={rulesOpen} onClose={() => setRulesOpen(false)} />
    </>
  );
}
