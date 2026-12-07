import { describe, it, expect } from 'vitest';
import { getImposterCount, pickImposters, pickPair, dealSeats } from '../engine/deal.js';
import { WORD_PAIRS } from '../data/words.js';

const players = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8', 'p9', 'p10'];

describe('getImposterCount', () => {
  it('returns 1 for 4–7 players on auto', () => {
    for (let n = 4; n <= 7; n++) expect(getImposterCount(n, 'auto')).toBe(1);
  });
  it('returns 2 for 8–12 players on auto', () => {
    for (let n = 8; n <= 12; n++) expect(getImposterCount(n, 'auto')).toBe(2);
  });
  it('overrides with explicit 1', () => expect(getImposterCount(10, 1)).toBe(1));
  it('overrides with explicit 2', () => expect(getImposterCount(10, 2)).toBe(2));
});

describe('pickImposters', () => {
  const seqRand = (seq: number[]) => {
    let i = 0;
    return () => seq[i++];
  };

  it('picks the correct count', () => {
    const result = pickImposters(players, 2);
    expect(result).toHaveLength(2);
  });

  it('never picks the same player twice', () => {
    for (let i = 0; i < 20; i++) {
      const result = pickImposters(players, 2);
      expect(new Set(result).size).toBe(2);
    }
  });

  it('only picks from the given pool', () => {
    const result = pickImposters(players, 3);
    expect(result.every((id) => players.includes(id))).toBe(true);
  });

  it('is deterministic with a fixed rand function', () => {
    // rand(10)=0 picks p1, rand(9)=0 picks p2
    const rand = seqRand([0, 0]);
    expect(pickImposters(players, 2, rand)).toEqual(['p1', 'p2']);
  });
});

describe('pickPair', () => {
  it('picks a pair from the correct category', () => {
    for (let i = 0; i < 10; i++) {
      const pair = pickPair(WORD_PAIRS, 'Food', []);
      expect(pair.category).toBe('Food');
    }
  });

  it('avoids already-used pairs when alternatives exist', () => {
    const foodPairs = WORD_PAIRS.filter((p) => p.category === 'Food');
    const usedIds = foodPairs.slice(0, foodPairs.length - 1).map((p) => p.id);
    const pair = pickPair(WORD_PAIRS, 'Food', usedIds);
    expect(usedIds).not.toContain(pair.id);
  });

  it('resets and picks from all pairs when all are used', () => {
    const foodIds = WORD_PAIRS.filter((p) => p.category === 'Food').map((p) => p.id);
    const pair = pickPair(WORD_PAIRS, 'Food', foodIds);
    expect(pair.category).toBe('Food');
  });

  it('picks from all categories when category is All', () => {
    const pair = pickPair(WORD_PAIRS, 'All', []);
    expect(WORD_PAIRS.some((p) => p.id === pair.id)).toBe(true);
  });
});

describe('dealSeats', () => {
  const pair = WORD_PAIRS[0]; // Jollof rice / Fried rice
  const imposterIds = ['p1', 'p2'];
  const seats = dealSeats(players, pair, imposterIds, true);

  it('creates one seat per player', () => {
    expect(seats).toHaveLength(players.length);
  });

  it('marks correct players as imposters', () => {
    const impSeats = seats.filter((s) => s.isImposter);
    expect(impSeats.map((s) => s.playerId).sort()).toEqual(['p1', 'p2'].sort());
  });

  it('gives imposters the other word', () => {
    const impSeat = seats.find((s) => s.playerId === 'p1')!;
    const innocentSeat = seats.find((s) => s.playerId === 'p3')!;
    expect(impSeat.word).not.toBe(innocentSeat.word);
  });

  it('all players start alive and unguessed', () => {
    expect(seats.every((s) => s.alive && !s.guessed)).toBe(true);
  });

  it('coin flip true: innocents get pair.a, imposters get pair.b', () => {
    const innocent = seats.find((s) => s.playerId === 'p3')!;
    const imposter = seats.find((s) => s.playerId === 'p1')!;
    expect(innocent.word).toBe(pair.a);
    expect(imposter.word).toBe(pair.b);
  });

  it('coin flip false: innocents get pair.b, imposters get pair.a', () => {
    const flippedSeats = dealSeats(players, pair, imposterIds, false);
    const innocent = flippedSeats.find((s) => s.playerId === 'p3')!;
    const imposter = flippedSeats.find((s) => s.playerId === 'p1')!;
    expect(innocent.word).toBe(pair.b);
    expect(imposter.word).toBe(pair.a);
  });
});
