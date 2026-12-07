'use client';

import { useState } from 'react';
import { useGame } from '@/context/GameContext';
import { Countdown } from '@/components/Countdown';
import { ScreenWrapper } from '@/components/ScreenWrapper';

export function RevealScreen() {
  const { view, markReady } = useGame();
  const [holding, setHolding] = useState(false);
  const [ready, setReady] = useState(false);
  if (!view) return null;

  function handleReady() {
    if (ready) return;
    setReady(true);
    markReady();
  }

  return (
    <ScreenWrapper className="flex flex-col min-h-dvh bg-zinc-950 text-white px-5 py-8 select-none">
      <div className="text-center mb-2">
        <p className="text-zinc-500 text-sm">Round {view.round}</p>
        <h2 className="text-2xl font-bold mt-1">Your secret word</h2>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center gap-6">
        {view.deadline && (
          <Countdown deadline={view.deadline} serverNow={view.serverNow} />
        )}

        <div className="w-full max-w-sm">
          <button
            onPointerDown={() => setHolding(true)}
            onPointerUp={() => setHolding(false)}
            onPointerLeave={() => setHolding(false)}
            className="relative w-full bg-zinc-800 border-2 border-zinc-700 rounded-3xl py-12 px-8 text-center touch-none select-none overflow-hidden"
          >
            {/* Word — always present, blurred until held */}
            <span className={`text-3xl font-black text-amber-400 break-words block ${holding ? 'word-shown' : 'word-hidden'}`}>
              {view.you.word}
            </span>
            {/* Overlay shown when not holding */}
            {!holding && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 pointer-events-none">
                <span className="text-4xl">👁️</span>
                <span className="text-zinc-400 font-medium text-sm">Hold to reveal</span>
              </div>
            )}
          </button>
          <p className="text-zinc-600 text-xs text-center mt-3">
            Word is hidden when you release. No screenshots!
          </p>
        </div>
      </div>

      <button
        onClick={handleReady}
        disabled={ready}
        className="w-full bg-amber-500 hover:bg-amber-400 disabled:bg-zinc-700 disabled:text-zinc-500 text-black font-bold text-lg py-4 rounded-2xl transition-colors mt-auto"
      >
        {ready ? 'Waiting for others…' : "I've seen my word — Ready!"}
      </button>
    </ScreenWrapper>
  );
}
