// client/src/components/HandoverScreen.jsx — Pass-and-play screen shield with Bright Theme
import React from 'react';
import { Icon } from './AppIcon.jsx';

export default function HandoverScreen({ nextPlayerName, onReady }) {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 850,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(255, 255, 255, 0.96)',
        backdropFilter: 'blur(16px)',
        padding: '2rem',
        textAlign: 'center',
      }}
    >
      <div style={{ marginBottom: '1rem', color: '#ea580c', filter: 'drop-shadow(0 4px 10px rgba(234, 88, 12, 0.2))' }}>
        <Icon name="shield" size={64} strokeWidth={1.8} />
      </div>
      <h2 style={{ fontSize: '2.4rem', marginBottom: '0.8rem', color: '#0f172a', fontWeight: 900 }}>
        Pass the Device
      </h2>
      <p style={{ maxWidth: 480, color: 'var(--text-secondary)', marginBottom: '2rem', lineHeight: 1.6, fontSize: '1.05rem' }}>
        Hand the device over to <strong style={{ color: '#ea580c' }}>{nextPlayerName || 'Player 2'}</strong>.
        The board remains hidden to prevent peeking at the seeded race layout!
      </p>
      <button
        onClick={onReady}
        className="btn btn-primary inline-flex items-center gap-2"
        style={{ padding: '0.85rem 2.4rem', fontSize: '1.1rem', fontWeight: 800 }}
      >
        <span>I Am Ready to Play</span>
        <Icon name="arrowRight" size={18} />
      </button>
    </div>
  );
}
