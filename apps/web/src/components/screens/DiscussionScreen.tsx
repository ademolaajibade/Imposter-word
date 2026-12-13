'use client';

import { useState } from 'react';
import { useGame } from '@/context/GameContext';
import { Countdown } from '@/components/Countdown';

export function DiscussionScreen() {
  const { view, markReady } = useGame();
  const [ready, setReady] = useState(false);
  const [showWord, setShowWord] = useState(false);
  if (!view) return null;

  const isAlive = view.you.alive;

  function handleReady() {
    if (ready || !isAlive) return;
    setReady(true);
    markReady();
  }

  // Group clues by player (latest round only, then all rounds)
  const rounds = view.clues.reduce<Record<number, typeof view.clues>>((acc, c) => {
    (acc[c.round] ??= []).push(c);
    return acc;
  }, {});

  return (
    <div className="flex flex-col min-h-dvh bg-zinc-950 text-white px-5 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-zinc-500 text-xs">Round {view.round}</p>
          <h2 className="text-xl font-bold">🗣️ Discuss!</h2>
          <p className="text-zinc-500 text-xs mt-0.5">Hop on the call and settle this 👀</p>
        </div>
        {view.deadline && (
          <div className="text-right">
            <Countdown deadline={view.deadline} serverNow={view.serverNow} />
          </div>
        )}
      </div>

      {!isAlive && (
        <div className="bg-zinc-800 text-zinc-400 text-sm text-center py-2 rounded-xl mb-4">
          👻 You're out — watching as spectator
        </div>
      )}

      {/* Clue history */}
      <div className="flex-1 overflow-y-auto space-y-5 mb-4">
        {Object.entries(rounds)
          .sort(([a], [b]) => Number(b) - Number(a))
          .map(([round, clues]) => (
            <div key={round}>
              <p className="text-zinc-600 text-xs mb-2 uppercase tracking-wider">Round {round}</p>
              <div className="space-y-2">
                {clues.map((c, i) => {
                  const player = view.players.find((p) => p.id === c.playerId);
                  const isMe = c.playerId === view.you.id;
                  return (
                    <div key={i} className="flex items-baseline gap-3">
                      <span className={`text-sm font-semibold min-w-0 shrink-0 ${isMe ? 'text-amber-400' : 'text-zinc-400'}`}>
                        {player?.name ?? '?'}
                      </span>
                      <span className={c.text === '(no clue)' ? 'text-zinc-600 italic' : 'text-white'}>
                        {c.text}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
      </div>

      {/* Hold to see word again */}
      {view.you.word && (
        <button
          onPointerDown={() => setShowWord(true)}
          onPointerUp={() => setShowWord(false)}
          onPointerLeave={() => setShowWord(false)}
          className="w-full bg-zinc-800 border border-zinc-700 rounded-xl py-3 text-sm text-zinc-400 touch-none mb-3"
        >
          {showWord ? (
            <span className="text-amber-400 font-bold text-lg">{view.you.word}</span>
          ) : (
            '👁️ Hold to see your word'
          )}
        </button>
      )}

      {isAlive && (
        <button
          onClick={handleReady}
          disabled={ready}
          className="w-full bg-amber-500 hover:bg-amber-400 disabled:bg-zinc-700 disabled:text-zinc-500 text-black font-bold text-lg py-4 rounded-2xl transition-colors"
        >
          {ready ? 'Waiting for others…' : 'Ready to Vote 🗳️'}
        </button>
      )}
    </div>
  );
}
