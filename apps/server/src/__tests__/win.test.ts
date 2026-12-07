import { describe, it, expect } from 'vitest';
import { checkWin, checkGuessWin } from '../engine/win.js';
import type { Seat } from '../engine/types.js';

function makeSeat(id: string, isImposter: boolean, alive: boolean): Seat {
  return { playerId: id, word: 'x', isImposter, alive, guessed: false };
}

describe('checkWin', () => {
  it('returns null when game is still in progress', () => {
    const seats = [
      makeSeat('p1', true, true),   // 1 imposter alive
      makeSeat('p2', false, true),  // 3 innocents alive
      makeSeat('p3', false, true),
      makeSeat('p4', false, true),
    ];
    expect(checkWin(seats)).toBeNull();
  });

  it('innocents win when all imposters are eliminated', () => {
    const seats = [
      makeSeat('p1', true, false),  // imposter out
      makeSeat('p2', false, true),
      makeSeat('p3', false, true),
    ];
    expect(checkWin(seats)).toEqual({ winner: 'INNOCENTS' });
  });

  it('imposters win when equal to living innocents', () => {
    // 2 imposters, 2 innocents alive
    const seats = [
      makeSeat('p1', true, true),
      makeSeat('p2', true, true),
      makeSeat('p3', false, true),
      makeSeat('p4', false, true),
      makeSeat('p5', false, false), // innocent eliminated, doesn't count
    ];
    expect(checkWin(seats)).toEqual({ winner: 'IMPOSTERS' });
  });

  it('imposters win when they outnumber innocents', () => {
    const seats = [
      makeSeat('p1', true, true),
      makeSeat('p2', true, true),
      makeSeat('p3', false, true),
    ];
    expect(checkWin(seats)).toEqual({ winner: 'IMPOSTERS' });
  });

  it('no win when only one player of each type remains', () => {
    // 1 imposter, 2 innocents: imposters < innocents, no innocents win yet
    const seats = [
      makeSeat('p1', true, true),
      makeSeat('p2', false, true),
      makeSeat('p3', false, true),
    ];
    expect(checkWin(seats)).toBeNull();
  });
});

describe('checkGuessWin', () => {
  it('returns true for exact match (case-insensitive)', () => {
    expect(checkGuessWin('Jollof Rice', 'jollof rice', [])).toBe(true);
    expect(checkGuessWin('JOLLOF RICE', 'Jollof rice', [])).toBe(true);
  });

  it('returns true for a known alias', () => {
    expect(checkGuessWin('jollof', 'Jollof rice', ['jollof'])).toBe(true);
  });

  it('returns false for a wrong guess', () => {
    expect(checkGuessWin('fried rice', 'Jollof rice', [])).toBe(false);
  });

  it('ignores extra spaces', () => {
    expect(checkGuessWin('jollof  rice', 'jollof rice', [])).toBe(true);
    expect(checkGuessWin('  jollof rice  ', 'jollof rice', [])).toBe(true);
  });
});
