// Gameberry — asymmetric editorial game lounge.
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { GAME_REGISTRY } from '../engines/registry.js';
import GameCard from '../components/GameCard.jsx';
import { EmblemArt } from '../components/TableArt.jsx';
import { Icon } from '../components/AppIcon.jsx';
import { useAuth } from '../net/AuthContext.jsx';

export default function Home() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const openTable = (gameId, opponentType) => navigate('/lobby', {
    state: { selectedGame: gameId, opponentType },
  });

  const xMark = (
    <svg viewBox="0 0 36 36" className="w-7 h-7" aria-hidden="true">
      <path d="M10 10L26 26M26 10L10 26" stroke="#9BBC0F" strokeWidth="5" strokeLinecap="square" />
    </svg>
  );
  const oMark = (
    <svg viewBox="0 0 36 36" className="w-7 h-7" aria-hidden="true">
      <circle cx="18" cy="18" r="9.5" stroke="#E6ECE8" strokeWidth="5" fill="none" />
    </svg>
  );

  return (
    <div className="space-y-9 view-enter">
      {/* Asymmetric 12-column top showcase */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Featured table — 7 columns */}
        <div className="lg:col-span-7 slate-slab p-4 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-4 flex-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-lcd-tint border border-lcd/50 text-lcd font-pixel text-[10px] font-bold uppercase tracking-wider">
              <span className="w-2 h-2 bg-lcd inline-block" />
              <span>FEATURED // 1 OR 2 PLAYERS</span>
            </div>
            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-chalk uppercase leading-tight">
                Tic-Tac-Toe
              </h1>
              <p className="text-sm text-muted leading-relaxed mt-2 max-w-md">
                Three in a row. Classic monochrome duel against the Gameberry CPU or another player beside you on the same keyboard.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button onClick={() => openTable('tic-tac-toe', 'bot')} className="keycap-green px-5 py-3 text-sm uppercase tracking-wide flex items-center gap-2.5">
                <svg className="w-4 h-4 text-ink" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true"><path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" /></svg>
                <span>Play Solo</span>
              </button>
              <button onClick={() => openTable('tic-tac-toe', 'local')} className="keycap-dark px-5 py-3 text-sm uppercase tracking-wide flex items-center gap-2.5">
                <svg className="w-4 h-4 text-lcd" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true"><path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z" /></svg>
                <span>Pass &amp; Play</span>
              </button>
            </div>
          </div>

          {/* Tactile board sculpture */}
          <button
            onClick={() => openTable('tic-tac-toe', 'bot')}
            className="board-well p-3 w-36 h-36 sm:p-3.5 sm:w-44 sm:h-44 shrink-0 cursor-pointer hover:border-lcd hover:scale-[1.03] transition-all"
            aria-label="Play Tic-Tac-Toe"
          >
            <div className="grid grid-cols-3 gap-2 w-full h-full">
              <div className="bg-chassis border border-hairline rounded flex items-center justify-center">{xMark}</div>
              <div className="bg-chassis border border-hairline rounded" />
              <div className="bg-chassis border border-hairline rounded" />
              <div className="bg-chassis border border-hairline rounded" />
              <div className="bg-chassis border border-hairline rounded flex items-center justify-center">{oMark}</div>
              <div className="bg-chassis border border-hairline rounded" />
              <div className="bg-chassis border border-hairline rounded" />
              <div className="bg-chassis border border-hairline rounded" />
              <div className="bg-chassis border border-hairline rounded flex items-center justify-center">{xMark}</div>
            </div>
          </button>
        </div>

        {/* Player ledger — 5 columns */}
        <div className="lg:col-span-5 slate-slab p-4 sm:p-7 flex flex-col justify-between gap-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0">
              <button onClick={() => navigate('/profile')} className="w-12 h-12 rounded-xl overflow-hidden shrink-0 border-2 border-lcd cursor-pointer hover:scale-105 transition-transform">
                <EmblemArt id="snake" className="w-full h-full" />
              </button>
              <div className="min-w-0">
                <span className="font-pixel text-[10px] font-bold uppercase tracking-wider text-lcd block">Player Ledger</span>
                <button onClick={() => navigate('/profile')} className="font-display text-xl font-bold text-chalk uppercase truncate hover:text-lcd transition-colors cursor-pointer">
                  {user?.username || 'PLAYER-1'}
                </button>
              </div>
            </div>
            <button onClick={() => navigate('/profile')} className="keycap-mini px-3 py-1.5 text-xs uppercase shrink-0">My Record</button>
          </div>

          <div className="grid grid-cols-2 gap-3 bg-well p-3.5 rounded-xl border border-hairline">
            <div>
              <span className="font-pixel text-[10px] font-bold text-muted uppercase block">Matches Won</span>
              <span className="font-mono-tab text-2xl font-extrabold text-lcd mt-0.5 block">{user?.wins || 0}</span>
            </div>
            <div className="border-l border-hairline pl-3.5">
              <span className="font-pixel text-[10px] font-bold text-muted uppercase block">Win Rate</span>
              <span className="font-mono-tab text-2xl font-extrabold text-lcd mt-0.5 block">
                {user?.wins || user?.losses
                  ? `${Math.round(((user?.wins || 0) / ((user?.wins || 0) + (user?.losses || 0))) * 100)}%`
                  : '0%'}
              </span>
            </div>
          </div>

          <button onClick={() => openTable('tic-tac-toe', 'bot')} className="keycap-dark w-full py-3 px-4 text-sm uppercase tracking-wider flex items-center justify-between">
            <span>Resume Tic-Tac-Toe</span>
            <Icon name="arrowRight" size={15} className="text-lcd" />
          </button>
        </div>
      </section>

      {/* Game shelf */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-hairline pb-2.5">
          <h2 className="font-display text-2xl font-bold text-chalk uppercase">All Tables</h2>
          <span className="font-pixel text-[11px] font-bold text-muted uppercase">Select a cartridge to open board &amp; rules</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {GAME_REGISTRY.map((game) => <GameCard key={game.id} game={game} />)}
        </div>
      </section>
    </div>
  );
}
