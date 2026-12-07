import { describe, it, expect } from 'vitest';
import { tallyVotes, resolveVotes } from '../engine/voting.js';

const living = ['p1', 'p2', 'p3', 'p4', 'p5'];

describe('tallyVotes', () => {
  it('counts votes per player', () => {
    const votes = { p1: 'p3', p2: 'p3', p3: 'p1', p4: 'SKIP', p5: 'p1' };
    const tally = tallyVotes(votes, living);
    expect(tally['p3']).toBe(2);
    expect(tally['p1']).toBe(2);
    expect(tally['SKIP']).toBe(1);
  });

  it('initialises all living players with 0', () => {
    const tally = tallyVotes({}, living);
    for (const id of living) expect(tally[id]).toBe(0);
  });
});

describe('resolveVotes', () => {
  it('eliminates the player with the most votes', () => {
    const tally = { p1: 3, p2: 1, p3: 1, p4: 0, p5: 0, SKIP: 0 };
    const result = resolveVotes(tally, living);
    expect(result).toEqual({ kind: 'eliminated', playerId: 'p1' });
  });

  it('returns tied when two players share the top', () => {
    const tally = { p1: 2, p2: 2, p3: 1, p4: 0, p5: 0, SKIP: 0 };
    const result = resolveVotes(tally, living);
    expect(result.kind).toBe('tied');
    if (result.kind === 'tied') expect(result.candidates.sort()).toEqual(['p1', 'p2']);
  });

  it('skips when Skip has the most votes', () => {
    const tally = { p1: 1, p2: 0, p3: 0, p4: 0, p5: 0, SKIP: 3 };
    const result = resolveVotes(tally, living);
    expect(result).toEqual({ kind: 'skipped' });
  });

  it('skips when Skip ties the top player count', () => {
    const tally = { p1: 2, p2: 0, p3: 0, p4: 0, p5: 0, SKIP: 2 };
    const result = resolveVotes(tally, living);
    expect(result).toEqual({ kind: 'skipped' });
  });

  it('skips when no votes are cast', () => {
    const tally = { p1: 0, p2: 0, p3: 0, p4: 0, p5: 0, SKIP: 0 };
    const result = resolveVotes(tally, living);
    expect(result).toEqual({ kind: 'skipped' });
  });
});
