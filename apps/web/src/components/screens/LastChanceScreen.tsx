'use client';

import { useState } from 'react';
import { useGame } from '@/context/GameContext';
import { Countdown } from '@/components/Countdown';

export function LastChanceScreen() {
  const { view, submitGuess } = useGame();
  const [text, setText] = useState('');
  const [submitted, setSubmitted] = useState(false);
  if (!view) return null;

  const isMyLastChance = view.you.canGuess;
  const guessingPlayer = view.players.find((p) => p.id === view.lastResult?.eliminatedId)
    ?? view.players.find((p) => !p.alive && p.id !== view.you.id);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim() || submitted) return;
    setSubmitted(true);
    submitGuess(text.trim());
  }

  if (isMyLastChance) {
    return (
      <div className="flex flex-col min-h-dvh bg-zinc-950 text-white px-5 py-8">
        <div className="text-center mb-8">
          <p className="text-5xl mb-3">🕵️</p>
          <h2 className="text-2xl font-black text-red-400">You've been caught!</h2>
          <p className="text-zinc-400 mt-2">Guess the innocents' word to win for your team</p>
        </div>

        {view.deadline && (
          <div className="text-center mb-6">
            <Countdown deadline={view.deadline} serverNow={view.serverNow} />
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-auto">
          <input
            autoFocus
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={60}
            placeholder="Type the innocents' word…"
            disabled={submitted}
            className="w-full bg-zinc-800 border border-zinc-700 text-white text-lg px-4 py-4 rounded-2xl placeholder-zinc-500 focus:outline-none focus:border-amber-500 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!text.trim() || submitted}
            className="w-full bg-red-600 hover:bg-red-500 disabled:opacity-40 text-white font-bold text-lg py-4 rounded-2xl transition-colors"
          >
            {submitted ? 'Guess submitted…' : 'Submit Guess'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-dvh bg-zinc-950 text-white px-5 py-8 items-center justify-center">
      <p className="text-5xl mb-6">⏳</p>
      <h2 className="text-2xl font-bold text-center">
        {guessingPlayer?.name ?? 'The imposter'} is guessing the word…
      </h2>
      {view.deadline && (
        <div className="mt-6">
          <Countdown deadline={view.deadline} serverNow={view.serverNow} />
        </div>
      )}
    </div>
  );
}
