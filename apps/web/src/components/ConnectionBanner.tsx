'use client';

import { useGame } from '@/context/GameContext';

export function ConnectionBanner() {
  const { connected } = useGame();
  if (connected) return null;
  return (
    <div className="fixed top-0 inset-x-0 z-50 bg-zinc-800 text-zinc-300 text-sm text-center py-2 px-4">
      Reconnecting…
    </div>
  );
}
