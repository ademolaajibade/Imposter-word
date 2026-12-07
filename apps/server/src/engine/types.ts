import type { Phase, RoomSettings, Clue, LastResult } from '@imposter-word/shared';

export interface Player {
  id: string;
  tokenHash: string;
  name: string;
  connected: boolean;
  joinedAt: number;
  score: number;
}

export interface Seat {
  playerId: string;
  word: string;        // SECRET — never sent in PlayerView
  isImposter: boolean; // SECRET — never sent in PlayerView
  alive: boolean;
  guessed: boolean;    // used last-chance guess
}

export interface EliminatedEntry {
  round: number;
  playerId: string;
  wasImposter: boolean;
}

export interface Game {
  pairId: string;
  innocentWord: string;      // SECRET
  imposterWord: string;      // SECRET
  seats: Seat[];
  round: number;
  turnOrder: string[];       // living player ids, shuffled each round
  turnIndex: number;
  clues: Clue[];
  votes: Record<string, string | 'SKIP'>; // SECRET during VOTING phase
  confirmed: string[];       // player ids who confirmed their vote
  revoteCandidates: string[] | null;
  eliminated: EliminatedEntry[];
  readyPlayers: string[];    // players who tapped Ready (REVEAL or DISCUSSION)
  lastResult: LastResult | null;
  lastChancePlayerId: string | null; // imposter currently guessing
  winner: 'INNOCENTS' | 'IMPOSTERS' | null;
}

export interface Room {
  code: string;
  hostId: string;
  players: Player[];
  settings: RoomSettings;
  usedPairIds: string[];
  phase: Phase;
  deadline: number | null;
  game: Game | null;
}

export interface WordPair {
  id: string;
  category: string;
  a: string;
  b: string;
  aliases: { a: string[]; b: string[] };
}
