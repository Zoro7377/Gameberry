// Gameberry — "CRUSHED!" victory stamp with LCD confetti.
import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Icon } from './AppIcon.jsx';

const CONFETTI_COLORS = ['#9BBC0F', '#E6ECE8', '#B2D419', '#6E8809', '#8E9AA2', '#C6EB26'];

export default function CrushedStamp({ winnerName = 'Player 1', loserName = 'Opponent', onDismiss }) {
  useEffect(() => {
    const timer = setTimeout(() => { if (onDismiss) onDismiss(); }, 3500);
    return () => clearTimeout(timer);
  }, [onDismiss]);

  const confettiPieces = Array.from({ length: 36 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    delay: Math.random() * 0.4,
    duration: 1.8 + Math.random() * 1.5,
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    size: 9 + Math.random() * 10,
  }));

  return (
    <div
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-obsidian/90 backdrop-blur-md"
      onClick={onDismiss}
    >
      {confettiPieces.map((p) => (
        <motion.div
          key={p.id}
          initial={{ y: '-10vh', x: `${p.x}vw`, rotate: 0, opacity: 1 }}
          animate={{ y: '110vh', rotate: 720, opacity: 0.9 }}
          transition={{ duration: p.duration, delay: p.delay, ease: 'easeIn' }}
          className="absolute rounded-sm pointer-events-none"
          style={{ width: p.size, height: p.size * 1.6, background: p.color }}
        />
      ))}

      <motion.div
        initial={{ scale: 3.5, rotate: -18, opacity: 0 }}
        animate={{ scale: 1, rotate: -6, opacity: 1 }}
        transition={{ type: 'spring', damping: 12, stiffness: 220 }}
        onClick={(e) => e.stopPropagation()}
        className="rounded-3xl px-10 py-8 text-center bg-obsidian max-w-[90vw]"
        style={{ border: '6px dashed #9BBC0F', boxShadow: '0 20px 60px rgba(155,188,15,0.25)' }}
      >
        <h1 className="font-display text-7xl font-bold text-lcd leading-none tracking-[0.12em] m-0">CRUSHED!</h1>
        <div className="font-jakarta text-xl font-bold text-chalk uppercase tracking-wider mt-4">
          <span className="text-lcd">{winnerName}</span> conquered{' '}
          <span className="text-chalk">{loserName}</span>
        </div>
      </motion.div>

      <motion.button
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        onClick={(e) => { e.stopPropagation(); if (onDismiss) onDismiss(); }}
        className="keycap-dark px-8 py-3 mt-8 text-base uppercase"
      >
        <Icon name="x" size={16} /> Dismiss &amp; View Results
      </motion.button>
    </div>
  );
}
