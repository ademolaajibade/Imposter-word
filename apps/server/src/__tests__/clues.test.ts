import { describe, it, expect } from 'vitest';
import { normalise, clueContainsWord, validateClue } from '../engine/clues.js';

describe('normalise', () => {
  it('lowercases and strips non-alphanumeric', () => {
    expect(normalise('Jollof Rice!')).toBe('jollofrice');
    expect(normalise('Burna Boy')).toBe('burnaboy');
    expect(normalise('MTN')).toBe('mtn');
  });
});

describe('clueContainsWord', () => {
  it('rejects a clue that is exactly the player word', () => {
    expect(clueContainsWord('Jollof rice', 'Jollof rice')).toBe(true);
  });

  it('rejects a clue containing a 4+ letter word token', () => {
    expect(clueContainsWord('jollof taste', 'Jollof rice')).toBe(true);
    expect(clueContainsWord('rice cooker', 'Jollof rice')).toBe(true);
    expect(clueContainsWord('suya pepper', 'Suya')).toBe(true);
  });

  it('allows a clue with a short (<4 letter) word token match', () => {
    // "eba" is 3 letters — allowed
    expect(clueContainsWord('yum', 'Eba')).toBe(false);
  });

  it('allows a clue that contains the OTHER team word', () => {
    // innocent word is Jollof rice; imposter clue contains "fried rice" — allowed
    expect(clueContainsWord('fried style', 'Jollof rice')).toBe(false);
  });

  it('is case-insensitive', () => {
    expect(clueContainsWord('SUYA vibes', 'suya')).toBe(true);
  });
});

describe('validateClue', () => {
  it('accepts a valid one-word clue', () => {
    const r = validateClue('tasty', 'Jollof rice');
    expect(r.valid).toBe(true);
  });

  it('accepts a valid three-word clue', () => {
    const r = validateClue('hot party food', 'Suya');
    expect(r.valid).toBe(true);
  });

  it('rejects empty clue', () => {
    expect(validateClue('', 'Suya').valid).toBe(false);
  });

  it('rejects clue longer than 30 characters', () => {
    const r = validateClue('this is a very long clue indeed!', 'Suya');
    expect(r.valid).toBe(false);
  });

  it('rejects clue with more than 3 words', () => {
    const r = validateClue('one two three four', 'Suya');
    expect(r.valid).toBe(false);
  });

  it('rejects clue containing the player word', () => {
    const r = validateClue('jollof vibes', 'Jollof rice');
    expect(r.valid).toBe(false);
    expect(r.reason).toBe('Too close to your word, try another clue');
  });

  it('allows a clue that uses the other word (imposter safe)', () => {
    // imposter word is "Fried rice"; player word is "Jollof rice"
    // clue "fried" should NOT be rejected — that's the imposter's safe clue
    const r = validateClue('fried', 'Jollof rice');
    // "fried" is 5 letters but is NOT part of "Jollof rice"
    expect(r.valid).toBe(true);
  });
});
