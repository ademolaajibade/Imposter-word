'use client';

import { useEffect, useRef, useState } from 'react';
import { playTick } from '@/lib/sounds';

interface Props {
  deadline: number;
  serverNow: number;
}

export function useCountdownSeconds(deadline: number | null, serverNow: number): number {
  const [secs, setSecs] = useState(0);
  const receivedAt = useRef(Date.now());

  useEffect(() => { receivedAt.current = Date.now(); }, [serverNow]);

  useEffect(() => {
    if (!deadline) return;
    const tick = () => {
      const elapsed = Date.now() - receivedAt.current;
      setSecs(Math.max(0, Math.ceil((deadline - (serverNow + elapsed)) / 1000)));
    };
    tick();
    const id = setInterval(tick, 200);
    return () => clearInterval(id);
  }, [deadline, serverNow]);

  return secs;
}

export function Countdown({ deadline, serverNow }: Props) {
  const secs = useCountdownSeconds(deadline, serverNow);
  const prevSecs = useRef(secs);

  useEffect(() => {
    if (secs <= 5 && secs > 0 && secs < prevSecs.current) {
      playTick();
    }
    prevSecs.current = secs;
  }, [secs]);

  const color = secs > 10 ? 'text-zinc-300' : secs > 5 ? 'text-amber-400' : 'text-red-400';
  const urgent = secs <= 4 && secs > 0;

  const m = Math.floor(secs / 60);
  const s = secs % 60;
  const display = m > 0 ? `${m}:${String(s).padStart(2, '0')}` : `0:${String(s).padStart(2, '0')}`;

  return (
    <span className={`font-mono font-bold tabular-nums ${color} ${urgent ? 'urgent' : ''}`}>
      {display}
    </span>
  );
}
