// Gameberry — Pre-round LCD 3-2-1 countdown.
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSound } from '../audio/SoundContext.jsx';

export default function Countdown321({ onComplete }) {
  const [count, setCount] = useState(3);
  const { playSound } = useSound();

  useEffect(() => {
    playSound('countdown_tick');
    const timer = setInterval(() => {
      setCount((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          playSound('win_nikal');
          setTimeout(onComplete, 400);
          return 0;
        }
        playSound('countdown_tick');
        return prev - 1;
      });
    }, 850);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="fixed inset-0 z-[900] flex items-center justify-center bg-obsidian/90 backdrop-blur-md">
      <div className="slate-slab px-10 py-8 flex flex-col items-center gap-3">
        <span className="font-pixel text-[10px] font-bold uppercase tracking-wider text-muted">Initializing Table</span>
        <AnimatePresence mode="wait">
          <motion.div
            key={count}
            initial={{ scale: 0.2, opacity: 0 }}
            animate={{ scale: 1.2, opacity: 1 }}
            exit={{ scale: 2, opacity: 0 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className={`font-display text-8xl font-bold leading-none ${count === 0 ? 'text-lcd' : 'text-chalk'}`}
          >
            {count === 0 ? 'GO!' : count}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
