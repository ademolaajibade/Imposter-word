'use client';

import { useEffect } from 'react';
import { useGame } from '@/context/GameContext';
import { ScreenWrapper } from '@/components/ScreenWrapper';
import { playGameOver } from '@/lib/sounds';

export function GameOverScreen() {
  const { view, playAgain, leaveRoom } = useGame();
  if (!view || !view.gameOver) return null;

  const { winner, innocentWord, imposterWord, imposterIds } = view.gameOver;
  const isHost = view.you.id === view.hostId;

  const sortedPlayers = [...view.players].sort((a, b) => b.score - a.score);

  useEffect(() => {
    if (winner === 'INNOCENTS' || winner === 'IMPOSTERS') playGameOver(winner);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Group clues by player for history
  const cluesByPlayer = view.clues.reduce<Record<string, typeof view.clues>>((acc, c) => {
    (acc[c.playerId] ??= []).push(c);
    return acc;
  }, {});

  return (
    <ScreenWrapper className="flex flex-col min-h-dvh bg-zinc-950 text-white px-5 py-6 overflow-y-auto">
      {/* Winner banner */}
      <div className={`pop-in rounded-3xl p-6 text-center mb-6 ${
        winner === 'INNOCENTS'
          ? 'bg-green-900 border border-green-600'
          : winner === 'IMPOSTERS'
          ? 'bg-red-900 border border-red-600'
          : 'bg-zinc-800 border border-zinc-600'
      }`}>
        <p className="text-5xl mb-2">
          {winner === 'INNOCENTS' ? '🎉' : winner === 'IMPOSTERS' ? '🕵️' : '🤷'}
        </p>
        <h1 className={`text-3xl font-black ${winner !== 'DRAW' ? 'shimmer' : ''}`}>
          {winner === 'INNOCENTS' ? 'Innocents Win!' : winner === 'IMPOSTERS' ? 'Imposters Win!' : 'No Winner'}
        </h1>
      </div>

      {/* The two words */}
      <div className="bg-zinc-900 rounded-2xl p-5 mb-4">
        <h3 className="text-zinc-400 text-xs uppercase tracking-wider mb-3">The words</h3>
        <div className="flex gap-3">
          <div className="flex-1 bg-green-900/40 rounded-xl p-3 text-center">
            <p className="text-zinc-400 text-xs mb-1">Innocents had</p>
            <p className="text-green-300 font-bold text-lg">{innocentWord}</p>
          </div>
          <div className="flex-1 bg-red-900/40 rounded-xl p-3 text-center">
            <p className="text-zinc-400 text-xs mb-1">Imposters had</p>
            <p className="text-red-300 font-bold text-lg">{imposterWord}</p>
          </div>
        </div>
      </div>

      {/* Scoreboard */}
      <div className="bg-zinc-900 rounded-2xl p-4 mb-4">
        <h3 className="text-zinc-400 text-xs uppercase tracking-wider mb-3">Scoreboard</h3>
        <div className="space-y-2">
          {sortedPlayers.map((p, i) => {
            const isImposter = imposterIds.includes(p.id);
            const isMe = p.id === view.you.id;
            return (
              <div key={p.id} className={`flex items-center gap-3 ${isMe ? 'bg-zinc-800 rounded-xl px-3 py-2 -mx-3' : ''}`}>
                <span className="text-zinc-500 text-sm w-5">{i + 1}</span>
                <span className={`flex-1 font-medium ${isMe ? 'text-amber-400' : 'text-white'}`}>
                  {p.name}
                </span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                  isImposter ? 'bg-red-900 text-red-300' : 'bg-green-900 text-green-300'
                }`}>
                  {isImposter ? 'Imposter' : 'Innocent'}
                </span>
                <span className="text-amber-400 font-bold tabular-nums">{p.score} pts</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Clue history */}
      <div className="bg-zinc-900 rounded-2xl p-4 mb-6">
        <h3 className="text-zinc-400 text-xs uppercase tracking-wider mb-3">Clue history</h3>
        <div className="space-y-3">
          {view.players.map((p) => {
            const clues = cluesByPlayer[p.id];
            if (!clues?.length) return null;
            const isImposter = imposterIds.includes(p.id);
            return (
              <div key={p.id}>
                <div className="flex items-center gap-2 mb-1">
                  <span className={`font-semibold text-sm ${isImposter ? 'text-red-400' : 'text-zinc-300'}`}>
                    {p.name}
                  </span>
                  {isImposter && <span className="text-xs text-red-500">🕵️</span>}
                </div>
                <div className="flex flex-wrap gap-2">
                  {clues.map((c, i) => (
                    <span key={i} className="bg-zinc-800 text-zinc-300 text-sm px-3 py-1 rounded-lg">
                      R{c.round}: {c.text}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-3 pb-6">
        {isHost && (
          <button onClick={playAgain}
            className="w-full bg-amber-500 hover:bg-amber-400 text-black font-bold text-lg py-4 rounded-2xl">
            Play Again 🔄
          </button>
        )}
        <button onClick={leaveRoom}
          className="w-full bg-zinc-800 hover:bg-zinc-700 text-white font-medium text-lg py-4 rounded-2xl">
          Leave Room
        </button>
      </div>
    </ScreenWrapper>
  );
}
