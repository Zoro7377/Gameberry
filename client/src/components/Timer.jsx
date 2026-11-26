// client/src/components/Timer.jsx — High-precision requestAnimationFrame Stopwatch / Countdown
import React, { useState, useEffect } from 'react';
import { Icon } from './AppIcon.jsx';
import { formatTime } from '../core/stopwatch.js';
import { useSound } from '../audio/SoundContext.jsx';

export default function Timer({ stopwatch, countdown, isRunning = true }) {
  const [display, setDisplay] = useState('0:00.000');
  const [isCritical, setIsCritical] = useState(false);
  const { playSound } = useSound();

  useEffect(() => {
    let animId;
    let lastSecond = -1;

    function loop() {
      if (countdown) {
        const rem = countdown.remaining();
        setDisplay(formatTime(rem));
        const secondsLeft = Math.floor(rem / 1000);

        if (secondsLeft <= 10 && rem > 0) {
          setIsCritical(true);
          if (secondsLeft !== lastSecond) {
            playSound('tick');
            lastSecond = secondsLeft;
          }
        } else {
          setIsCritical(false);
        }
      } else if (stopwatch) {
        setDisplay(formatTime(stopwatch.elapsed()));
      }

      if (isRunning) {
        animId = requestAnimationFrame(loop);
      }
    }

    if (isRunning) {
      animId = requestAnimationFrame(loop);
    }

    return () => cancelAnimationFrame(animId);
  }, [stopwatch, countdown, isRunning]);

  // When the clock stops (round decided / timeout) show its final value
  // instead of freezing on the last animation frame.
  useEffect(() => {
    if (isRunning) return;
    if (countdown) setDisplay(formatTime(countdown.remaining()));
    else if (stopwatch) setDisplay(formatTime(stopwatch.elapsed()));
  }, [isRunning, countdown, stopwatch]);

  return (
    <div
      className={`font-mono-tab text-lg font-extrabold px-3.5 py-1.5 rounded-lg border inline-flex items-center gap-2 ${
        isCritical ? 'bg-[#2C1518] border-[#E6ECE8] text-chalk' : 'bg-well border-hairline text-lcd'
      }`}
    >
      <Icon name="timer" size={16} />
      <span>{display}</span>
    </div>
  );
}
