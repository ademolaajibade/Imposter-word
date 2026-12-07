import type { Game } from './types.js';

export type ScoreDeltas = Record<string, number>;

/** Called at each RESULT phase: +1 to innocents who voted for the eliminated imposter. */
export function voteScoreDeltas(
  votes: Record<string, string | 'SKIP'>,
  eliminatedId: string | null,
  wasImposter: boolean | null,
  innocentIds: Set<string>,
): ScoreDeltas {
  if (!eliminatedId || !wasImposter) return {};
  const deltas: ScoreDeltas = {};
  for (const [voterId, target] of Object.entries(votes)) {
    if (target === eliminatedId && innocentIds.has(voterId)) {
      deltas[voterId] = (deltas[voterId] ?? 0) + 1;
    }
  }
  return deltas;
}

/** Called when imposters win a round they survive: +1 per living imposter. */
export function imposterSurvivedRoundDeltas(livingImposterIds: string[]): ScoreDeltas {
  const deltas: ScoreDeltas = {};
  for (const id of livingImposterIds) {
    deltas[id] = (deltas[id] ?? 0) + 1;
  }
  return deltas;
}

/** Called at GAME_OVER. */
export function gameOverScoreDeltas(game: Game, winner: 'INNOCENTS' | 'IMPOSTERS'): ScoreDeltas {
  const deltas: ScoreDeltas = {};
  const imposterIds = new Set(game.seats.filter((s) => s.isImposter).map((s) => s.playerId));

  if (winner === 'INNOCENTS') {
    for (const seat of game.seats) {
      if (!seat.isImposter) {
        deltas[seat.playerId] = (deltas[seat.playerId] ?? 0) + 1; // every innocent +1
        if (seat.alive) {
          deltas[seat.playerId] += 2; // alive innocent +2
        }
      }
    }
  }

  if (winner === 'IMPOSTERS') {
    for (const seat of game.seats) {
      if (seat.isImposter) {
        deltas[seat.playerId] = (deltas[seat.playerId] ?? 0) + 3;
      }
    }
  }

  // Imposter correct guess bonus (+5), tracked via guessed flag
  for (const seat of game.seats) {
    if (seat.isImposter && seat.guessed) {
      deltas[seat.playerId] = (deltas[seat.playerId] ?? 0) + 5;
    }
  }

  return deltas;
}

export function mergeDeltas(...deltaSets: ScoreDeltas[]): ScoreDeltas {
  const result: ScoreDeltas = {};
  for (const d of deltaSets) {
    for (const [id, pts] of Object.entries(d)) {
      result[id] = (result[id] ?? 0) + pts;
    }
  }
  return result;
}
