'use client';

import { useState } from 'react';
import { useGame } from '@/context/GameContext';
import type { RoomSettings } from '@imposter-word/shared';

export function LobbyScreen() {
  const { view, startGame, leaveRoom, kickPlayer, updateSettings } = useGame();
  const [showSettings, setShowSettings] = useState(false);
  if (!view) return null;

  const isHost = view.you.id === view.hostId;
  const canStart = view.players.length >= 4;
  const roomUrl = typeof window !== 'undefined'
    ? `${window.location.origin}/r/${view.code}`
    : `/r/${view.code}`;

  function share() {
    const text = `Join my Imposter Word game: ${roomUrl}`;
    if (navigator.share) {
      navigator.share({ text }).catch(() => {});
    } else {
      navigator.clipboard.writeText(roomUrl).then(() => alert('Link copied!'));
    }
  }

  function copyCode() {
    if (view) navigator.clipboard.writeText(view.code);
  }

  function set<K extends keyof RoomSettings>(key: K, val: RoomSettings[K]) {
    if (!view) return;
    updateSettings({ ...view.settings, [key]: val });
  }

  const imposterCount =
    view.settings.imposters === 'auto'
      ? view.players.length >= 8 ? 2 : 1
      : view.settings.imposters;

  return (
    <div className="flex flex-col min-h-dvh bg-zinc-950 text-white px-5 py-6">
      {/* Room code */}
      <div className="text-center mb-6">
        <p className="text-zinc-500 text-xs uppercase tracking-widest mb-1">Room code</p>
        <button onClick={copyCode}
          className="text-5xl font-black font-mono tracking-widest text-amber-400 active:opacity-70">
          {view.code}
        </button>
        <p className="text-zinc-500 text-xs mt-1">Tap to copy</p>
      </div>

      {/* Share button */}
      <button onClick={share}
        className="w-full bg-zinc-800 hover:bg-zinc-700 text-white font-semibold py-3 rounded-xl mb-6">
        Share Link 🔗
      </button>

      {/* Player list */}
      <div className="bg-zinc-900 rounded-2xl p-4 mb-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-zinc-300">
            Players ({view.players.length}/12)
          </h2>
          <span className="text-zinc-500 text-sm">{imposterCount} imposter{imposterCount > 1 ? 's' : ''}</span>
        </div>
        <ul className="space-y-2">
          {view.players.map((p) => (
            <li key={p.id} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className={p.connected ? 'text-green-400' : 'text-zinc-600'}>●</span>
                <span className="text-white">{p.name}</span>
                {p.id === view.hostId && (
                  <span className="bg-amber-500 text-black text-xs font-bold px-2 py-0.5 rounded-full">HOST</span>
                )}
              </div>
              {isHost && p.id !== view.you.id && (
                <button onClick={() => kickPlayer(p.id)}
                  className="text-zinc-600 hover:text-red-400 text-sm active:opacity-70">
                  Remove
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>

      {/* Settings (host only) */}
      {isHost && (
        <div className="bg-zinc-900 rounded-2xl p-4 mb-4">
          <button onClick={() => setShowSettings(!showSettings)}
            className="w-full flex items-center justify-between text-zinc-300 font-semibold">
            <span>Settings</span>
            <span className="text-zinc-500">{showSettings ? '▲' : '▼'}</span>
          </button>
          {showSettings && (
            <div className="mt-4 space-y-4">
              <SettingRow label="Clue time">
                {([15, 25, 40] as const).map((s) => (
                  <Chip key={s} active={view.settings.clueSec === s} onClick={() => set('clueSec', s)}>
                    {s}s
                  </Chip>
                ))}
              </SettingRow>
              <SettingRow label="Discussion">
                {([60, 90, 120] as const).map((s) => (
                  <Chip key={s} active={view.settings.discussSec === s} onClick={() => set('discussSec', s)}>
                    {s}s
                  </Chip>
                ))}
              </SettingRow>
              <SettingRow label="Category">
                {(['All', 'Food', 'Naija life', 'Places', 'Music', 'Tech', 'Brands'] as const).map((c) => (
                  <Chip key={c} active={view.settings.category === c} onClick={() => set('category', c)}>
                    {c}
                  </Chip>
                ))}
              </SettingRow>
              <SettingRow label="Imposters">
                {(['auto', 1, 2] as const).map((v) => (
                  <Chip key={v} active={view.settings.imposters === v}
                    onClick={() => set('imposters', v)}>
                    {v === 'auto' ? 'Auto' : v}
                  </Chip>
                ))}
              </SettingRow>
            </div>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="mt-auto flex flex-col gap-3">
        {isHost ? (
          <button onClick={startGame}
            disabled={!canStart}
            className="w-full bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-black font-bold text-lg py-4 rounded-2xl transition-colors">
            {canStart ? 'Start Game' : `Need ${4 - view.players.length} more player${4 - view.players.length === 1 ? '' : 's'}`}
          </button>
        ) : (
          <p className="text-center text-zinc-500 text-sm">Waiting for host to start…</p>
        )}
        <button onClick={leaveRoom}
          className="w-full text-zinc-500 hover:text-zinc-300 font-medium py-3 rounded-2xl">
          Leave Room
        </button>
      </div>
    </div>
  );
}

function SettingRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-zinc-500 text-xs mb-2">{label}</p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick}
      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
        active ? 'bg-amber-500 text-black' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
      }`}>
      {children}
    </button>
  );
}
