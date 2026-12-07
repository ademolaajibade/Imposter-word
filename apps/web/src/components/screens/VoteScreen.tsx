'use client';

import { useState } from 'react';
import { useGame } from '@/context/GameContext';
import { Countdown } from '@/components/Countdown';
import { ScreenWrapper } from '@/components/ScreenWrapper';
import { playVoteConfirm } from '@/lib/sounds';

export function VoteScreen() {
  const { view, selectVote, confirmVote } = useGame();
  const [confirmed, setConfirmed] = useState(false);
  if (!view) return null;

  const isRevote = view.phase === 'REVOTE';
  const isAlive = view.you.alive;
  const selection = view.you.mySelection;

  // Valid targets: living players except self; during revote only revote candidates
  const candidates = view.players.filter((p) => {
    if (!p.alive || p.id === view.you.id) return false;
    if (isRevote && view.revoteCandidates) return view.revoteCandidates.includes(p.id);
    return true;
  });

  function handleSelect(targetId: string) {
    if (confirmed || !isAlive) return;
    selectVote(targetId);
  }

  function handleConfirm() {
    if (confirmed || !isAlive) return;
    setConfirmed(true);
    playVoteConfirm();
    confirmVote();
  }

  return (
    <ScreenWrapper className="flex flex-col min-h-dvh bg-zinc-950 text-white px-5 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-zinc-500 text-xs">{isRevote ? 'Revote' : `Round ${view.round}`}</p>
          <h2 className="text-xl font-bold">
            {isRevote ? '⚡ Revote' : '🗳️ Vote to eliminate'}
          </h2>
        </div>
        {view.deadline && (
          <Countdown deadline={view.deadline} serverNow={view.serverNow} />
        )}
      </div>

      {/* Confirmed count */}
      <p className="text-zinc-500 text-sm text-center mb-4">
        {view.confirmedCount} / {view.players.filter((p) => p.alive).length} voted
      </p>

      {!isAlive && (
        <div className="bg-zinc-800 text-zinc-400 text-sm text-center py-2 rounded-xl mb-4">
          👻 You're out — watching
        </div>
      )}

      {/* Candidate list */}
      <div className="flex-1 space-y-3 mb-4">
        {candidates.map((p) => {
          const selected = selection === p.id;
          return (
            <button
              key={p.id}
              onClick={() => handleSelect(p.id)}
              disabled={confirmed || !isAlive}
              className={`w-full text-left px-5 py-4 rounded-2xl font-semibold text-lg transition-colors ${
                selected
                  ? 'bg-amber-500 text-black'
                  : 'bg-zinc-800 hover:bg-zinc-700 text-white'
              }`}
            >
              {p.name}
            </button>
          );
        })}

        {/* Skip option */}
        <button
          onClick={() => handleSelect('SKIP')}
          disabled={confirmed || !isAlive}
          className={`w-full text-left px-5 py-4 rounded-2xl font-medium text-lg transition-colors ${
            selection === 'SKIP'
              ? 'bg-zinc-600 text-white'
              : 'bg-zinc-900 border border-zinc-700 hover:bg-zinc-800 text-zinc-400'
          }`}
        >
          Skip (no vote)
        </button>
      </div>

      {/* Confirm */}
      {isAlive && (
        <button
          onClick={handleConfirm}
          disabled={confirmed}
          className="w-full bg-amber-500 hover:bg-amber-400 disabled:bg-zinc-700 disabled:text-zinc-500 text-black font-bold text-lg py-4 rounded-2xl transition-colors"
        >
          {confirmed ? 'Vote locked in ✓' : selection && selection !== 'SKIP' ? `Vote for ${candidates.find(p => p.id === selection)?.name}` : 'Confirm Vote'}
        </button>
      )}
    </ScreenWrapper>
  );
}
