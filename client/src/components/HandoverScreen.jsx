// client/src/components/HandoverScreen.jsx — Pass-and-play shield with dark hardware theme
import React from 'react';
import { Icon } from './AppIcon.jsx';

export default function HandoverScreen({ nextPlayerName, onReady }) {
  return (
    <div className="fixed inset-0 z-[850] flex items-center justify-center bg-obsidian/95 backdrop-blur-md p-6 text-center">
      <div className="slate-slab w-full max-w-md p-6 sm:p-8 flex flex-col items-center gap-4">
        <Icon name="shield" size={56} strokeWidth={1.8} className="text-lcd" />
        <h2 className="font-display text-3xl font-bold uppercase text-chalk">Pass the Device</h2>
        <p className="text-sm text-muted leading-relaxed">
          Hand the device to <strong className="text-lcd">{nextPlayerName || 'Player 2'}</strong>. The seeded minefield stays hidden so both legs are identical.
        </p>
        <button
          onClick={onReady}
          className="keycap-green inline-flex items-center gap-2 px-6 py-3 text-sm uppercase font-bold"
        >
          <span>I Am Ready to Play</span>
          <Icon name="arrowRight" size={16} />
        </button>
      </div>
    </div>
  );
}
