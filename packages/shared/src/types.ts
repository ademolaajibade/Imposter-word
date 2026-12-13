export type Phase =
  | 'LOBBY'
  | 'REVEAL'
  | 'CLUES'
  | 'DISCUSSION'
  | 'VOTING'
  | 'REVOTE'
  | 'RESULT'
  | 'LAST_CHANCE'
  | 'GAME_OVER';

export interface PlayerPublic {
  id: string;
  name: string;
  connected: boolean;
  alive: boolean;
  score: number;
}

export interface Clue {
  round: number;
  playerId: string;
  text: string;
}

export interface LastResult {
  tally: Record<string, number>;
  votes: Record<string, string>;
  eliminatedId: string | null;
  wasImposter: boolean | null;
}

export interface GameOver {
  winner: 'INNOCENTS' | 'IMPOSTERS';
  innocentWord: string;
  imposterWord: string;
  imposterIds: string[];
}

export interface YouView {
  id: string;
  word: string | null;
  alive: boolean;
  mySelection: string | null;
  canGuess: boolean;
  clueHint: string | null;
}

export interface PlayerView {
  serverNow: number;
  code: string;
  phase: Phase;
  deadline: number | null;
  hostId: string;
  players: PlayerPublic[];
  settings: RoomSettings;
  round: number;
  currentTurnId: string | null;
  clues: Clue[];
  confirmedCount: number;
  revoteCandidates: string[] | null;
  lastResult: LastResult | null;
  gameOver: GameOver | null;
  you: YouView;
}

export interface RoomSettings {
  clueSec: number;
  discussSec: number;
  category: string;
  imposters: 'auto' | 1 | 2;
}
