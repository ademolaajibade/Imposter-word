import { randomBytes, randomInt, createHash } from 'crypto';
import { ROOM_CODE_ALPHABET, ROOM_CODE_LENGTH } from '@imposter-word/shared';

export function generateToken(): string {
  return randomBytes(16).toString('hex'); // 128-bit, 32 hex chars
}

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export function generatePlayerId(): string {
  return randomBytes(8).toString('hex');
}

export function generateRoomCode(existingCodes: Set<string>): string {
  for (let attempt = 0; attempt < 100; attempt++) {
    let code = '';
    for (let i = 0; i < ROOM_CODE_LENGTH; i++) {
      code += ROOM_CODE_ALPHABET[randomInt(ROOM_CODE_ALPHABET.length)];
    }
    if (!existingCodes.has(code)) return code;
  }
  throw new Error('Could not generate unique room code');
}
