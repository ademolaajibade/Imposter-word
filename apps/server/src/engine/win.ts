import type { Seat } from './types.js';

export type WinResult = { winner: 'INNOCENTS' | 'IMPOSTERS' } | null;

export function checkWin(seats: Seat[]): WinResult {
  const living = seats.filter((s) => s.alive);
  const livingImposters = living.filter((s) => s.isImposter);
  const livingInnocents = living.filter((s) => !s.isImposter);

  // Imposters win: living imposters >= living innocents (and at least one imposter)
  if (livingImposters.length > 0 && livingImposters.length >= livingInnocents.length) {
    return { winner: 'IMPOSTERS' };
  }

  // Innocents win: no imposters left alive
  if (livingImposters.length === 0) {
    return { winner: 'INNOCENTS' };
  }

  return null;
}

export function checkGuessWin(guess: string, innocentWord: string, aliases: string[]): boolean {
  const norm = (s: string) => s.toLowerCase().replace(/\s+/g, ' ').trim();
  const normGuess = norm(guess);
  if (normGuess === norm(innocentWord)) return true;
  return aliases.some((a) => norm(a) === normGuess);
}
