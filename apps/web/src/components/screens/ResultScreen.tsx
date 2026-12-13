'use client';

import { useEffect } from 'react';
import { useGame } from '@/context/GameContext';
import { ScreenWrapper } from '@/components/ScreenWrapper';
import { playEliminated } from '@/lib/sounds';

export function ResultScreen() {
  const { view, advanceResult } = useGame();
  if (!view || !view.lastResult) return null;

  const { tally, votes, eliminatedId, wasImposter } = view.lastResult;
  const isHost = view.you.id === view.hostId;
  const eliminated = eliminatedId ? view.players.find((p) => p.id === eliminatedId) : null;

  // Sort players by votes descending
  const sorted = [...view.players]
    .filter((p) => tally[p.id] !== undefined)
    .sort((a, b) => (tally[b.id] ?? 0) - (tally[a.id] ?? 0));

  useEffect(() => {
    if (eliminatedId !== null) playEliminated(!!wasImposter);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eliminatedId]);

  return (
    <ScreenWrapper className="flex flex-col min-h-dvh bg-zinc-950 text-white px-5 py-6">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-xl font-bold">Vote result</h2>
      </div>

      {/* Elimination card */}
      {eliminated ? (
        <div className={`pop-in rounded-2xl p-6 text-center mb-6 ${
          wasImposter ? 'bg-green-900 border border-green-700' : 'bg-red-900 border border-red-700'
        }`}>
          <p className="text-4xl mb-2">{wasImposter ? '🎉' : '😬'}</p>
          <p className="text-2xl font-black">{eliminated.name}</p>
          <p className={`text-lg font-semibold mt-1 ${wasImposter ? 'text-green-300' : 'text-red-300'}`}>
            was {wasImposter ? 'an Imposter!' : 'Innocent'}
          </p>
        </div>
      ) : (
        <div className="bg-zinc-800 rounded-2xl p-6 text-center mb-6">
          <p className="text-3xl mb-2">🤷</p>
          <p className="text-xl font-bold">Nobody eliminated</p>
          <p className="text-zinc-400 text-sm mt-1">The vote was tied or skipped</p>
        </div>
      )}

      {/* Vote tally */}
      <div className="bg-zinc-900 rounded-2xl p-4 mb-4">
        <h3 className="text-zinc-400 text-xs uppercase tracking-wider mb-3">Vote tally</h3>
        <div className="space-y-2">
          {sorted.map((p) => (
            <div key={p.id} className="flex items-center gap-3">
              <span className="text-white font-medium flex-1">{p.name}</span>
              <span className="text-zinc-400 text-sm">{tally[p.id] ?? 0} vote{(tally[p.id] ?? 0) !== 1 ? 's' : ''}</span>
            </div>
          ))}
          {(tally['SKIP'] ?? 0) > 0 && (
            <div className="flex items-center gap-3">
              <span className="text-zinc-500 flex-1">Skip</span>
              <span className="text-zinc-500 text-sm">{tally['SKIP']} vote{tally['SKIP'] !== 1 ? 's' : ''}</span>
            </div>
          )}
        </div>
      </div>

      {/* Who voted for whom */}
      <div className="bg-zinc-900 rounded-2xl p-4">
        <h3 className="text-zinc-400 text-xs uppercase tracking-wider mb-3">Votes cast</h3>
        <div className="space-y-1.5">
          {Object.entries(votes).map(([voterId, targetId]) => {
            const voter = view.players.find((p) => p.id === voterId);
            const target = view.players.find((p) => p.id === targetId);
            const isMe = voterId === view.you.id;
            return (
              <div key={voterId} className="flex items-center gap-2 text-sm">
                <span className={`font-medium ${isMe ? 'text-amber-400' : 'text-zinc-300'}`}>
                  {voter?.name ?? '?'}
                </span>
                <span className="text-zinc-600">→</span>
                <span className="text-zinc-400">
                  {targetId === 'SKIP' ? 'Skip' : target?.name ?? '?'}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Continue */}
      <div className="mt-6">
        {isHost ? (
          <button
            onClick={advanceResult}
            className="w-full bg-amber-500 hover:bg-amber-400 text-black font-bold text-lg py-4 rounded-2xl transition-colors"
          >
            Continue →
          </button>
        ) : (
          <p className="text-center text-zinc-500 text-sm">Waiting for host to continue…</p>
        )}
      </div>
    </ScreenWrapper>
  );
}
