export function normalise(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]/g, '');
}

export function clueContainsWord(clueText: string, playerWord: string): boolean {
  const clueTokens = clueText.trim().split(/\s+/).map(normalise);
  const wordTokens = playerWord.split(/\s+/).map(normalise);

  // Check full normalised match
  if (normalise(clueText) === normalise(playerWord)) return true;

  // Check each word-part that is 4+ letters
  for (const wordToken of wordTokens) {
    if (wordToken.length >= 4 && clueTokens.includes(wordToken)) return true;
  }

  return false;
}

export interface ClueValidation {
  valid: boolean;
  reason?: string;
}

export function validateClue(clueText: string, playerWord: string): ClueValidation {
  const trimmed = clueText.trim();

  if (trimmed.length === 0) return { valid: false, reason: 'Clue cannot be empty' };
  if (trimmed.length > 30) return { valid: false, reason: 'Clue must be at most 30 characters' };

  const wordCount = trimmed.split(/\s+/).length;
  if (wordCount > 3) return { valid: false, reason: 'Clue must be 1 to 3 words' };

  if (clueContainsWord(trimmed, playerWord)) {
    return { valid: false, reason: 'Too close to your word, try another clue' };
  }

  return { valid: true };
}
