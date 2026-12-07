'use client';

import { useEffect, useState } from 'react';
import { isSoundEnabled, setSoundEnabled } from '@/lib/sounds';

export function SoundToggle() {
  const [on, setOn] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('iw_sound');
    if (stored === 'off') {
      setOn(false);
      setSoundEnabled(false);
    }
  }, []);

  function toggle() {
    const next = !on;
    setOn(next);
    setSoundEnabled(next);
    localStorage.setItem('iw_sound', next ? 'on' : 'off');
  }

  return (
    <button
      onClick={toggle}
      aria-label={on ? 'Mute sounds' : 'Unmute sounds'}
      className="text-zinc-500 hover:text-zinc-300 text-xl active:opacity-60 transition-colors"
    >
      {on ? '🔊' : '🔇'}
    </button>
  );
}
