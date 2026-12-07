import { describe, it, expect } from 'vitest';
import {
  voteScoreDeltas,
  imposterSurvivedRoundDeltas,
  gameOverScoreDeltas,
  mergeDeltas,
} from '../engine/scoring.js';
import type { Game } from '../engine/types.js';

function makeGame(overrides: Partial<Game> = {}): Game {
  return {
    pairId: 'f01',
    innocentWord: 'Jollof rice',
    imposterWord: 'Fried rice',
    seats: [],
    round: 2,
    turnOrder: [],
    turnIndex: 0,
    clues: [],
    votes: {},
    confirmed: [],
    revoteCandidates: null,
    eliminated: [],
    readyPlayers: [],
    lastResult: null,
    lastChancePlayerId: null,
    winner: null,
    ...overrides,
  };
}

describe('voteScoreDeltas', () => {
  it('gives +1 to innocents who voted for the eliminated imposter', () => {
    const votes = { p1: 'p5', p2: 'p5', p3: 'p1', p4: 'SKIP' } as Record<string, string>;
    const innocents = new Set(['p1', 'p2', 'p3', 'p4']);
    const deltas = voteScoreDeltas(votes, 'p5', true, innocents);
    expect(deltas['p1']).toBe(1);
    expect(deltas['p2']).toBe(1);
    expect(deltas['p3']).toBeUndefined(); // voted for p1, not p5
    expect(deltas['p4']).toBeUndefined(); // voted skip
  });

  it('gives nothing if eliminated player was innocent', () => {
    const votes = { p1: 'p3', p2: 'p3' } as Record<string, string>;
    const innocents = new Set(['p1', 'p2']);
    const deltas = voteScoreDeltas(votes, 'p3', false, innocents);
    expect(Object.keys(deltas)).toHaveLength(0);
  });

  it('gives nothing if no one was eliminated', () => {
    const deltas = voteScoreDeltas({}, null, null, new Set());
    expect(Object.keys(deltas)).toHaveLength(0);
  });
});

describe('imposterSurvivedRoundDeltas', () => {
  it('gives +1 per living imposter', () => {
    const deltas = imposterSurvivedRoundDeltas(['p1', 'p2']);
    expect(deltas['p1']).toBe(1);
    expect(deltas['p2']).toBe(1);
  });
});

describe('gameOverScoreDeltas — innocents win', () => {
  const seats = [
    { playerId: 'p1', isImposter: true, alive: false, word: 'x', guessed: false },
    { playerId: 'p2', isImposter: false, alive: true, word: 'x', guessed: false },
    { playerId: 'p3', isImposter: false, alive: true, word: 'x', guessed: false },
    { playerId: 'p4', isImposter: false, alive: false, word: 'x', guessed: false },
  ];
  const game = makeGame({ seats });
  const deltas = gameOverScoreDeltas(game, 'INNOCENTS');

  it('gives +1 to every innocent', () => {
    expect(deltas['p2']).toBeGreaterThanOrEqual(1);
    expect(deltas['p3']).toBeGreaterThanOrEqual(1);
    expect(deltas['p4']).toBeGreaterThanOrEqual(1);
  });

  it('gives +2 extra to alive innocents', () => {
    expect(deltas['p2']).toBe(3); // +1 innocent + +2 alive
    expect(deltas['p3']).toBe(3);
    expect(deltas['p4']).toBe(1); // eliminated, only +1
  });

  it('gives nothing to imposters', () => {
    expect(deltas['p1']).toBeUndefined();
  });
});

describe('gameOverScoreDeltas — imposters win', () => {
  const seats = [
    { playerId: 'p1', isImposter: true, alive: true, word: 'x', guessed: false },
    { playerId: 'p2', isImposter: true, alive: true, word: 'x', guessed: false },
    { playerId: 'p3', isImposter: false, alive: true, word: 'x', guessed: false },
  ];
  const game = makeGame({ seats });
  const deltas = gameOverScoreDeltas(game, 'IMPOSTERS');

  it('gives +3 to each imposter', () => {
    expect(deltas['p1']).toBe(3);
    expect(deltas['p2']).toBe(3);
  });

  it('gives nothing to innocents', () => {
    expect(deltas['p3']).toBeUndefined();
  });
});

describe('gameOverScoreDeltas — imposter correct guess', () => {
  const seats = [
    { playerId: 'p1', isImposter: true, alive: false, word: 'x', guessed: true }, // guessed correctly
    { playerId: 'p2', isImposter: false, alive: false, word: 'x', guessed: false },
  ];
  const game = makeGame({ seats });
  const deltas = gameOverScoreDeltas(game, 'IMPOSTERS');

  it('gives +5 for correct guess on top of +3', () => {
    expect(deltas['p1']).toBe(8); // 3 + 5
  });
});

describe('mergeDeltas', () => {
  it('sums deltas across multiple sets', () => {
    const a = { p1: 1, p2: 2 };
    const b = { p1: 3, p3: 1 };
    const merged = mergeDeltas(a, b);
    expect(merged['p1']).toBe(4);
    expect(merged['p2']).toBe(2);
    expect(merged['p3']).toBe(1);
  });
});
