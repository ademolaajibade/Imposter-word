import { randomInt } from 'crypto';
import type { Seat, WordPair } from './types.js';

export type RandFn = (n: number) => number;

const secureRand: RandFn = (n) => randomInt(n);

export function getImposterCount(
  playerCount: number,
  setting: 'auto' | 1 | 2,
): number {
  if (setting === 1) return 1;
  if (setting === 2) return 2;
  return playerCount >= 8 ? 2 : 1;
}

export function pickImposters(
  playerIds: string[],
  count: number,
  rand: RandFn = secureRand,
): string[] {
  const pool = [...playerIds];
  const chosen: string[] = [];
  for (let i = 0; i < count; i++) {
    const idx = rand(pool.length);
    chosen.push(pool[idx]);
    pool.splice(idx, 1);
  }
  return chosen;
}

export function pickPair(
  pairs: WordPair[],
  category: string,
  usedPairIds: string[],
  rand: RandFn = secureRand,
): WordPair {
  let pool = category === 'All' ? pairs : pairs.filter((p) => p.category === category);
  const unused = pool.filter((p) => !usedPairIds.includes(p.id));
  if (unused.length > 0) pool = unused;
  return pool[rand(pool.length)];
}

export function dealSeats(
  playerIds: string[],
  pair: WordPair,
  imposterIds: string[],
  coinFlip: boolean, // true → playerIds get pair.a, imposters get pair.b
): Seat[] {
  const innocentWord = coinFlip ? pair.a : pair.b;
  const imposterWord = coinFlip ? pair.b : pair.a;
  return playerIds.map((id) => ({
    playerId: id,
    word: imposterIds.includes(id) ? imposterWord : innocentWord,
    isImposter: imposterIds.includes(id),
    alive: true,
    guessed: false,
  }));
}
