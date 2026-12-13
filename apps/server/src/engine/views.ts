import type { PlayerView } from '@imposter-word/shared';
import type { Room } from './types.js';
import { WORD_PAIRS } from '../data/words.js';

const CATEGORY_HINTS: Record<string, string> = {
  'Food':       'Think: taste · texture · color · how it\'s prepared',
  'Naija life': 'Think: who uses it · where · what it\'s for',
  'Places':     'Think: area · vibe · what it\'s known for',
  'Music':      'Think: genre · era · style · what they\'re known for',
  'Tech':       'Think: what it does · platform · who uses it',
  'Brands':     'Think: product · color · what they sell',
};

/** Builds the per-player view — the anti-cheat projection layer.
 *  Never sends: roles, other players' words, the word pair, or votes before reveal. */
export function buildPlayerView(room: Room, playerId: string): PlayerView {
  const game = room.game;
  const seat = game?.seats.find((s) => s.playerId === playerId);

  const players = room.players.map((p) => ({
    id: p.id,
    name: p.name,
    connected: p.connected,
    alive: game?.seats.find((s) => s.playerId === p.id)?.alive ?? true,
    score: p.score,
  }));

  const revealVotes =
    room.phase === 'RESULT' ||
    room.phase === 'LAST_CHANCE' ||
    room.phase === 'GAME_OVER';

  const lastResult = revealVotes ? game?.lastResult ?? null : null;

  const gameOver =
    room.phase === 'GAME_OVER' && game
      ? {
          winner: game.winner as 'INNOCENTS' | 'IMPOSTERS',
          innocentWord: game.innocentWord,
          imposterWord: game.imposterWord,
          imposterIds: game.seats.filter((s) => s.isImposter).map((s) => s.playerId),
        }
      : null;

  const canGuess =
    room.phase === 'LAST_CHANCE' &&
    game?.lastChancePlayerId === playerId &&
    seat?.isImposter === true &&
    seat.guessed === false;

  const isMyClueTurn =
    room.phase === 'CLUES' &&
    game?.turnOrder[game.turnIndex] === playerId;
  const pair = game ? WORD_PAIRS.find((p) => p.id === game.pairId) : null;
  const clueHint = isMyClueTurn && pair
    ? (CATEGORY_HINTS[pair.category] ?? 'Think: describe it without saying the word')
    : null;

  return {
    serverNow: Date.now(),
    code: room.code,
    phase: room.phase,
    deadline: room.deadline,
    hostId: room.hostId,
    players,
    settings: room.settings,
    round: game?.round ?? 0,
    currentTurnId: game ? (game.turnOrder[game.turnIndex] ?? null) : null,
    clues: game?.clues ?? [],
    confirmedCount: game?.confirmed.length ?? 0,
    revoteCandidates: room.phase === 'REVOTE' ? (game?.revoteCandidates ?? null) : null,
    lastResult,
    gameOver,
    you: {
      id: playerId,
      word: seat?.word ?? null,
      alive: seat?.alive ?? true,
      mySelection: game?.votes[playerId] ?? null,
      canGuess: canGuess ?? false,
      clueHint,
    },
  };
}
