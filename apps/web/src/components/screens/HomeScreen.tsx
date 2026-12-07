'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useGame } from '@/context/GameContext';

export function HomeScreen() {
  const router = useRouter();
  const { view, createRoom, error, clearError } = useGame();
  const [mode, setMode] = useState<'idle' | 'create' | 'join'>('idle');
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (creating && view?.code) {
      router.push(`/r/${view.code}`);
    }
  }, [creating, view?.code, router]);

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    clearError();
    setCreating(true);
    createRoom(name.trim());
  }

  function handleJoin(e: React.FormEvent) {
    e.preventDefault();
    const c = code.trim().toUpperCase();
    if (!c || !name.trim()) return;
    router.push(`/r/${c}?name=${encodeURIComponent(name.trim())}`);
  }

  return (
    <div className="flex flex-col min-h-dvh bg-zinc-950 text-white px-5 py-10">
      {/* Header */}
      <div className="text-center mb-10">
        <h1 className="text-5xl font-black tracking-tight text-amber-400">Imposter Word</h1>
        <p className="mt-2 text-zinc-400 text-base">Find the imposter before they fool you</p>
      </div>

      {/* How to play (brief) */}
      {mode === 'idle' && (
        <div className="bg-zinc-900 rounded-2xl p-5 mb-8 text-sm text-zinc-300 space-y-2">
          <p>🕵️ Everyone gets a secret word. Imposters get a <em>slightly different</em> one.</p>
          <p>💬 Take turns giving one-word clues. Figure out who's faking.</p>
          <p>🗳️ Vote out the imposter before they win!</p>
        </div>
      )}

      {/* Actions */}
      {mode === 'idle' && (
        <div className="flex flex-col gap-4 mt-auto">
          <button
            onClick={() => setMode('create')}
            className="w-full bg-amber-500 hover:bg-amber-400 active:bg-amber-600 text-black font-bold text-lg py-4 rounded-2xl transition-colors"
          >
            Create a Room
          </button>
          <button
            onClick={() => setMode('join')}
            className="w-full bg-zinc-800 hover:bg-zinc-700 active:bg-zinc-900 text-white font-bold text-lg py-4 rounded-2xl transition-colors"
          >
            Join with Code
          </button>
        </div>
      )}

      {mode === 'create' && (
        <form onSubmit={handleCreate} className="flex flex-col gap-4 mt-auto">
          <label className="text-zinc-400 text-sm font-medium">Your name</label>
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={16}
            placeholder="Enter your name"
            className="w-full bg-zinc-800 border border-zinc-700 text-white text-lg px-4 py-4 rounded-2xl placeholder-zinc-500 focus:outline-none focus:border-amber-500"
          />
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <button
            type="submit"
            disabled={creating || !name.trim()}
            className="w-full bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-black font-bold text-lg py-4 rounded-2xl transition-colors"
          >
            {creating ? 'Creating…' : 'Create Room'}
          </button>
          <button type="button" onClick={() => { setMode('idle'); setCreating(false); clearError(); }}
            className="text-zinc-500 text-sm py-2">
            Cancel
          </button>
        </form>
      )}

      {mode === 'join' && (
        <form onSubmit={handleJoin} className="flex flex-col gap-4 mt-auto">
          <label className="text-zinc-400 text-sm font-medium">Room code</label>
          <input
            autoFocus
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            maxLength={5}
            placeholder="ABCDE"
            className="w-full bg-zinc-800 border border-zinc-700 text-white text-2xl text-center tracking-widest font-mono px-4 py-4 rounded-2xl placeholder-zinc-600 focus:outline-none focus:border-amber-500"
          />
          <label className="text-zinc-400 text-sm font-medium">Your name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={16}
            placeholder="Enter your name"
            className="w-full bg-zinc-800 border border-zinc-700 text-white text-lg px-4 py-4 rounded-2xl placeholder-zinc-500 focus:outline-none focus:border-amber-500"
          />
          <button
            type="submit"
            disabled={!code.trim() || !name.trim()}
            className="w-full bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-black font-bold text-lg py-4 rounded-2xl transition-colors"
          >
            Join Room
          </button>
          <button type="button" onClick={() => { setMode('idle'); clearError(); }}
            className="text-zinc-500 text-sm py-2">
            Cancel
          </button>
        </form>
      )}
    </div>
  );
}
