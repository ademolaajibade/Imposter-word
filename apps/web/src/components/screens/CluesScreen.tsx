'use client';

import { useState } from 'react';
import { useGame } from '@/context/GameContext';
import { Countdown } from '@/components/Countdown';
import { ScreenWrapper } from '@/components/ScreenWrapper';
import { playClueSubmit } from '@/lib/sounds';

export function CluesScreen() {
  const { view, submitClue, skipWord, error, clearError } = useGame();
  const [text, setText] = useState('');
  const [submitted, setSubmitted] = useState(false);
  if (!view) return null;

  const isMyTurn = view.currentTurnId === view.you.id;
  const isAlive = view.you.alive;
  const isHost = view.you.id === view.hostId;
  const currentPlayer = view.players.find((p) => p.id === view.currentTurnId);

  // Group clues by round
  const rounds = view.clues.reduce<Record<number, typeof view.clues>>((acc, c) => {
    (acc[c.round] ??= []).push(c);
    return acc;
  }, {});

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim() || submitted) return;
    clearError();
    submitClue(text.trim());
    playClueSubmit();
    setSubmitted(true);
    setText('');
  }

  return (
    <ScreenWrapper className="flex flex-col min-h-dvh bg-zinc-950 text-white px-5 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-zinc-500 text-xs">Round {view.round}</p>
          <h2 className="text-lg font-bold">
            {isMyTurn && isAlive ? '🎤 Your turn' : `${currentPlayer?.name ?? '…'}'s turn`}
          </h2>
        </div>
        {view.deadline && (
          <div className="text-right">
            <p className="text-zinc-500 text-xs">Time left</p>
            <Countdown deadline={view.deadline} serverNow={view.serverNow} />
          </div>
        )}
      </div>

      {/* Spectator banner */}
      {!isAlive && (
        <div className="bg-zinc-800 text-zinc-400 text-sm text-center py-2 rounded-xl mb-4">
          👻 You're out — watching as spectator
        </div>
      )}

      {/* Host skip button */}
      {isHost && (
        <button
          onClick={() => { if (confirm('Skip this word and pick a new one?')) skipWord(); }}
          className="w-full mb-3 py-2 rounded-xl border border-zinc-700 text-zinc-400 text-sm hover:border-red-500 hover:text-red-400 transition-colors"
        >
          ⏭ Skip word (host only)
        </button>
      )}

      {/* Clue input (current player only) */}
      {isMyTurn && isAlive && !submitted && (
        <form onSubmit={handleSubmit} className="mb-4">
          {view.you.clueHint && (
            <p className="text-amber-500/80 text-xs mb-2 bg-amber-500/10 px-3 py-2 rounded-lg">
              💡 {view.you.clueHint}
            </p>
          )}
          <div className="flex gap-2">
            <input
              autoFocus
              value={text}
              onChange={(e) => { setText(e.target.value); clearError(); }}
              maxLength={30}
              placeholder="1–3 word clue"
              className="flex-1 bg-zinc-800 border border-zinc-700 text-white px-4 py-3 rounded-xl placeholder-zinc-500 focus:outline-none focus:border-amber-500 text-base"
            />
            <button type="submit" disabled={!text.trim()}
              className="bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-black font-bold px-5 rounded-xl transition-colors">
              →
            </button>
          </div>
          {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
          <p className="text-zinc-600 text-xs mt-1">{text.length}/30 chars · max 3 words</p>
        </form>
      )}

      {isMyTurn && isAlive && submitted && (
        <div className="bg-zinc-800 text-zinc-400 text-sm text-center py-3 rounded-xl mb-4">
          Clue submitted — waiting for others…
        </div>
      )}

      {/* Clue history */}
      <div className="flex-1 overflow-y-auto space-y-5">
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
                    <div key={i} className={`flex items-baseline gap-3 ${isMe ? 'opacity-100' : ''}`}>
                      <span className={`text-sm font-semibold min-w-0 shrink-0 ${isMe ? 'text-amber-400' : 'text-zinc-400'}`}>
                        {player?.name ?? '?'}
                      </span>
                      <span className={`text-white ${c.text === '(no clue)' ? 'text-zinc-600 italic' : ''}`}>
                        {c.text}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        {view.clues.length === 0 && (
          <p className="text-zinc-600 text-sm text-center pt-10">No clues yet</p>
        )}
      </div>
    </ScreenWrapper>
  );
}
