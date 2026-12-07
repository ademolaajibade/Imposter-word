'use client';

import { useState } from 'react';
import { useGame } from '@/context/GameContext';

interface Props {
  code: string;
  defaultName?: string;
  onJoining: () => void;
}

export function JoinScreen({ code, defaultName = '', onJoining }: Props) {
  const { joinRoom, error, clearError } = useGame();
  const [name, setName] = useState(defaultName);

  function handleJoin(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    clearError();
    joinRoom(code, { name: name.trim() });
    onJoining();
  }

  return (
    <div className="flex flex-col min-h-dvh bg-zinc-950 text-white px-5 py-10">
      <div className="text-center mb-10">
        <p className="text-zinc-500 text-sm uppercase tracking-widest mb-2">Room</p>
        <h1 className="text-5xl font-black font-mono tracking-widest text-amber-400">{code}</h1>
      </div>

      <form onSubmit={handleJoin} className="flex flex-col gap-4 mt-auto">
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
          disabled={!name.trim()}
          className="w-full bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-black font-bold text-lg py-4 rounded-2xl transition-colors"
        >
          Join Game
        </button>
      </form>
    </div>
  );
}
