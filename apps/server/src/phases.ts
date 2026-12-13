import type { Server } from 'socket.io';
import {
  REVEAL_TIMEOUT_MS,
  VOTE_TIMEOUT_MS,
  REVOTE_TIMEOUT_MS,
  RESULT_AUTO_ADVANCE_MS,
  LAST_CHANCE_TIMEOUT_MS,
  HOST_RECONNECT_GRACE_MS,
} from '@imposter-word/shared';
import { getRoom, setRoom, rooms } from './store.js';
import { broadcastRoom, broadcastClose } from './broadcast.js';
import { setPhaseTimer, clearPhaseTimer, setNamedTimer, clearNamedTimer } from './timers.js';
import {
  getImposterCount,
  pickImposters,
  pickPair,
  dealSeats,
  shuffleDeterministic,
  tallyVotes,
  resolveVotes,
  checkWin,
  checkGuessWin,
  voteScoreDeltas,
  imposterSurvivedRoundDeltas,
  gameOverScoreDeltas,
  mergeDeltas,
} from './engine/index.js';
import { WORD_PAIRS } from './data/words.js';
import type { Game, Room } from './engine/types.js';
import { randomInt } from 'crypto';

// ─── helpers ────────────────────────────────────────────────────────────────

function emit(io: Server, code: string): void {
  broadcastRoom(io, code);
}

function livingIds(game: Game): string[] {
  return game.seats.filter((s) => s.alive).map((s) => s.playerId);
}

function livingImposterIds(game: Game): string[] {
  return game.seats.filter((s) => s.alive && s.isImposter).map((s) => s.playerId);
}

function applyDeltas(room: Room, deltas: Record<string, number>): void {
  for (const p of room.players) {
    if (deltas[p.id]) p.score += deltas[p.id];
  }
}

// ─── LOBBY ──────────────────────────────────────────────────────────────────

export function startGame(io: Server, code: string): void {
  const room = getRoom(code);
  if (!room || room.phase !== 'LOBBY' || room.players.length < 4) return;

  const pair = pickPair(WORD_PAIRS, room.settings.category, room.usedPairIds);
  const coinFlip = randomInt(2) === 1;
  const innocentWord = coinFlip ? pair.a : pair.b;
  const imposterWord = coinFlip ? pair.b : pair.a;

  const imposterCount = getImposterCount(room.players.length, room.settings.imposters);
  const imposterIds = pickImposters(room.players.map((p) => p.id), imposterCount);
  const seats = dealSeats(room.players.map((p) => p.id), pair, imposterIds, coinFlip);

  room.usedPairIds.push(pair.id);
  room.phase = 'REVEAL';
  room.deadline = Date.now() + REVEAL_TIMEOUT_MS;
  room.game = {
    pairId: pair.id,
    innocentWord,
    imposterWord,
    seats,
    round: 1,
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
  };

  setRoom(room);
  emit(io, code);
  setPhaseTimer(io, code, REVEAL_TIMEOUT_MS, () => resolveReveal(io, code));
}

// ─── REVEAL ─────────────────────────────────────────────────────────────────

export function playerReady(io: Server, code: string, playerId: string): void {
  const room = getRoom(code);
  if (!room || !room.game) return;
  const game = room.game;

  if (!game.readyPlayers.includes(playerId)) {
    game.readyPlayers.push(playerId);
  }

  if (room.phase === 'REVEAL') {
    const allReady = room.players.every((p) => game.readyPlayers.includes(p.id));
    if (allReady) {
      clearPhaseTimer(code);
      resolveReveal(io, code);
      return;
    }
  }

  if (room.phase === 'DISCUSSION') {
    const living = livingIds(game);
    const readyCount = game.readyPlayers.filter((id) => living.includes(id)).length;
    if (readyCount > living.length / 2) {
      clearPhaseTimer(code);
      transitionToVoting(io, code);
      return;
    }
  }

  setRoom(room);
  emit(io, code);
}

function resolveReveal(io: Server, code: string): void {
  const room = getRoom(code);
  if (!room || !room.game || room.phase !== 'REVEAL') return;
  transitionToClues(io, code);
}

// ─── CLUES ──────────────────────────────────────────────────────────────────

function transitionToClues(io: Server, code: string): void {
  const room = getRoom(code);
  if (!room || !room.game) return;
  const game = room.game;

  game.turnOrder = shuffleDeterministic(livingIds(game), (n) => randomInt(n));
  game.turnIndex = 0;
  game.readyPlayers = [];

  room.phase = 'CLUES';
  room.deadline = Date.now() + room.settings.clueSec * 1000;

  setRoom(room);
  emit(io, code);
  setPhaseTimer(io, code, room.settings.clueSec * 1000, () => advanceClue(io, code, null));
}

export function submitClue(io: Server, code: string, playerId: string, text: string): void {
  const room = getRoom(code);
  if (!room || !room.game || room.phase !== 'CLUES') return;
  const game = room.game;
  if (game.turnOrder[game.turnIndex] !== playerId) return;

  clearPhaseTimer(code);

  game.clues.push({ round: game.round, playerId, text });
  advanceClue(io, code, playerId);
}

function advanceClue(io: Server, code: string, _submitterId: string | null): void {
  const room = getRoom(code);
  if (!room || !room.game) return;
  const game = room.game;

  // Give (no clue) if the timer fired without a submission
  const currentPlayer = game.turnOrder[game.turnIndex];
  if (currentPlayer && !game.clues.some(
    (c) => c.round === game.round && c.playerId === currentPlayer,
  )) {
    game.clues.push({ round: game.round, playerId: currentPlayer, text: '(no clue)' });
  }

  game.turnIndex++;

  if (game.turnIndex >= game.turnOrder.length) {
    transitionToDiscussion(io, code);
    return;
  }

  room.deadline = Date.now() + room.settings.clueSec * 1000;
  setRoom(room);
  emit(io, code);
  setPhaseTimer(io, code, room.settings.clueSec * 1000, () => advanceClue(io, code, null));
}

// ─── DISCUSSION ─────────────────────────────────────────────────────────────

function transitionToDiscussion(io: Server, code: string): void {
  const room = getRoom(code);
  if (!room || !room.game) return;
  room.game.readyPlayers = [];
  room.phase = 'DISCUSSION';
  room.deadline = Date.now() + room.settings.discussSec * 1000;
  setRoom(room);
  emit(io, code);
  setPhaseTimer(io, code, room.settings.discussSec * 1000, () => transitionToVoting(io, code));
}

// ─── VOTING ─────────────────────────────────────────────────────────────────

function transitionToVoting(io: Server, code: string): void {
  const room = getRoom(code);
  if (!room || !room.game) return;
  room.game.votes = {};
  room.game.confirmed = [];
  room.phase = 'VOTING';
  room.deadline = Date.now() + VOTE_TIMEOUT_MS;
  setRoom(room);
  emit(io, code);
  setPhaseTimer(io, code, VOTE_TIMEOUT_MS, () => resolveVoting(io, code));
}

export function selectVote(
  io: Server,
  code: string,
  voterId: string,
  targetId: string,
): void {
  const room = getRoom(code);
  if (!room || !room.game) return;
  if (room.phase !== 'VOTING' && room.phase !== 'REVOTE') return;
  const game = room.game;

  const voterSeat = game.seats.find((s) => s.playerId === voterId);
  if (!voterSeat || !voterSeat.alive) return;
  if (game.confirmed.includes(voterId)) return; // already locked

  // Validate target
  if (targetId !== 'SKIP') {
    const targetSeat = game.seats.find((s) => s.playerId === targetId);
    if (!targetSeat || !targetSeat.alive || targetId === voterId) return;
    if (room.phase === 'REVOTE' && game.revoteCandidates && !game.revoteCandidates.includes(targetId)) return;
  }

  game.votes[voterId] = targetId;
  setRoom(room);
  emit(io, code);
}

export function confirmVote(io: Server, code: string, voterId: string): void {
  const room = getRoom(code);
  if (!room || !room.game) return;
  if (room.phase !== 'VOTING' && room.phase !== 'REVOTE') return;
  const game = room.game;

  const voterSeat = game.seats.find((s) => s.playerId === voterId);
  if (!voterSeat || !voterSeat.alive) return;
  if (game.confirmed.includes(voterId)) return;

  // An unconfirmed selection counts; no selection → SKIP
  if (!game.votes[voterId]) game.votes[voterId] = 'SKIP';
  if (!game.confirmed.includes(voterId)) game.confirmed.push(voterId);

  const living = livingIds(game);
  if (game.confirmed.length >= living.length) {
    clearPhaseTimer(code);
    resolveVoting(io, code);
    return;
  }

  setRoom(room);
  emit(io, code);
}

function resolveVoting(io: Server, code: string): void {
  const room = getRoom(code);
  if (!room || !room.game) return;
  if (room.phase !== 'VOTING' && room.phase !== 'REVOTE') return;
  const game = room.game;
  const isRevote = room.phase === 'REVOTE';

  const living = livingIds(game);
  const tally = tallyVotes(game.votes, isRevote ? (game.revoteCandidates ?? living) : living);
  const resolution = resolveVotes(tally, isRevote ? (game.revoteCandidates ?? living) : living);

  if (!isRevote && resolution.kind === 'tied') {
    // First tie → start revote
    game.revoteCandidates = resolution.candidates;
    game.votes = {};
    game.confirmed = [];
    room.phase = 'REVOTE';
    room.deadline = Date.now() + REVOTE_TIMEOUT_MS;
    setRoom(room);
    emit(io, code);
    setPhaseTimer(io, code, REVOTE_TIMEOUT_MS, () => resolveVoting(io, code));
    return;
  }

  // Build public vote record (all votes, including unconfirmed = SKIP)
  const publicVotes: Record<string, string> = {};
  for (const p of living) publicVotes[p] = game.votes[p] ?? 'SKIP';

  const eliminatedId = resolution.kind === 'eliminated' ? resolution.playerId : null;
  let wasImposter: boolean | null = null;

  if (eliminatedId) {
    const seat = game.seats.find((s) => s.playerId === eliminatedId)!;
    seat.alive = false;
    wasImposter = seat.isImposter;
    game.eliminated.push({ round: game.round, playerId: eliminatedId, wasImposter });

    // Score: innocents who voted correctly
    const innocentSet = new Set(game.seats.filter((s) => !s.isImposter).map((s) => s.playerId));
    const scoreD = voteScoreDeltas(publicVotes, eliminatedId, wasImposter, innocentSet);
    applyDeltas(room, scoreD);
  }

  // Score: surviving imposters get +1 for the round
  const survivingImpD = imposterSurvivedRoundDeltas(livingImposterIds(game));
  applyDeltas(room, survivingImpD);

  game.lastResult = {
    tally,
    votes: publicVotes,
    eliminatedId,
    wasImposter,
  };
  game.revoteCandidates = null;

  room.phase = 'RESULT';
  room.deadline = null;
  setRoom(room);
  emit(io, code);
  // 5-minute silent fallback so the game can't get permanently stuck
  setPhaseTimer(io, code, 5 * 60 * 1000, () => resolveResult(io, code));
}

// ─── RESULT ─────────────────────────────────────────────────────────────────

function resolveResult(io: Server, code: string): void {
  const room = getRoom(code);
  if (!room || !room.game || room.phase !== 'RESULT') return;
  const game = room.game;
  const { eliminatedId, wasImposter } = game.lastResult ?? {};

  // Immediate win check: imposters >= innocents (triggered by innocent elimination)
  const immediateWin = checkWin(game.seats);
  if (immediateWin && !(wasImposter && eliminatedId)) {
    transitionToGameOver(io, code, immediateWin.winner);
    return;
  }

  if (wasImposter && eliminatedId) {
    // Give the imposter their last chance
    game.lastChancePlayerId = eliminatedId;
    room.phase = 'LAST_CHANCE';
    room.deadline = Date.now() + LAST_CHANCE_TIMEOUT_MS;
    setRoom(room);
    emit(io, code);
    setPhaseTimer(io, code, LAST_CHANCE_TIMEOUT_MS, () => resolveLastChance(io, code, false));
    return;
  }

  // Innocent was eliminated or nobody was eliminated — check win, else next round
  afterElimination(io, code);
}

// ─── LAST CHANCE ────────────────────────────────────────────────────────────

export function submitGuess(io: Server, code: string, playerId: string, text: string): void {
  const room = getRoom(code);
  if (!room || !room.game || room.phase !== 'LAST_CHANCE') return;
  const game = room.game;
  if (game.lastChancePlayerId !== playerId) return;

  const seat = game.seats.find((s) => s.playerId === playerId);
  if (!seat || seat.guessed) return;
  seat.guessed = true;

  const pair = WORD_PAIRS.find((p) => p.id === game.pairId)!;
  const aliases = pair.aliases[game.innocentWord === pair.a ? 'a' : 'b'];
  const correct = checkGuessWin(text, game.innocentWord, aliases);

  clearPhaseTimer(code);
  resolveLastChance(io, code, correct);
}

function resolveLastChance(io: Server, code: string, correct: boolean): void {
  const room = getRoom(code);
  if (!room || !room.game) return;

  if (correct) {
    const seat = room.game.seats.find((s) => s.playerId === room.game!.lastChancePlayerId);
    if (seat) seat.guessed = true;
    transitionToGameOver(io, code, 'IMPOSTERS');
    return;
  }

  afterElimination(io, code);
}

// ─── WIN / NEXT ROUND ───────────────────────────────────────────────────────

function afterElimination(io: Server, code: string): void {
  const room = getRoom(code);
  if (!room || !room.game) return;
  const game = room.game;

  const win = checkWin(game.seats);
  const living = livingIds(game);

  if (win) {
    transitionToGameOver(io, code, win.winner);
    return;
  }

  if (living.length < 3) {
    // Not enough players, no winner
    transitionToGameOver(io, code, null);
    return;
  }

  // Start next round
  game.round++;
  game.votes = {};
  game.confirmed = [];
  game.lastChancePlayerId = null;
  transitionToClues(io, code);
}

function transitionToGameOver(
  io: Server,
  code: string,
  winner: 'INNOCENTS' | 'IMPOSTERS' | null,
): void {
  const room = getRoom(code);
  if (!room || !room.game) return;

  clearPhaseTimer(code);

  room.game.winner = winner;
  if (winner) {
    const deltas = gameOverScoreDeltas(room.game, winner);
    applyDeltas(room, deltas);
  }

  room.phase = 'GAME_OVER';
  room.deadline = null;
  setRoom(room);
  emit(io, code);
}

// ─── HOST CONTROLS ──────────────────────────────────────────────────────────

export function hostNext(io: Server, code: string): void {
  const room = getRoom(code);
  if (!room || room.phase !== 'RESULT') return;
  clearPhaseTimer(code);
  resolveResult(io, code);
}

export function hostSkipWord(io: Server, code: string): void {
  const room = getRoom(code);
  if (!room || !room.game) return;
  if (room.phase !== 'CLUES' && room.phase !== 'REVEAL') return;

  clearPhaseTimer(code);

  // Mark current pair as used and pick a fresh one
  const game = room.game;
  if (!room.usedPairIds.includes(game.pairId)) {
    room.usedPairIds.push(game.pairId);
  }

  const newPair = pickPair(WORD_PAIRS, room.settings.category, room.usedPairIds);
  const coinFlip = randomInt(2) === 1;
  const innocentWord = coinFlip ? newPair.a : newPair.b;
  const imposterWord = coinFlip ? newPair.b : newPair.a;

  const imposterCount = getImposterCount(room.players.length, room.settings.imposters);
  const imposterIds = pickImposters(room.players.map((p) => p.id), imposterCount);
  const seats = dealSeats(room.players.map((p) => p.id), newPair, imposterIds, coinFlip);

  room.usedPairIds.push(newPair.id);
  room.phase = 'REVEAL';
  room.deadline = Date.now() + REVEAL_TIMEOUT_MS;
  room.game = {
    pairId: newPair.id,
    innocentWord,
    imposterWord,
    seats,
    round: 1,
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
  };

  setRoom(room);
  emit(io, code);
  setPhaseTimer(io, code, REVEAL_TIMEOUT_MS, () => resolveReveal(io, code));
}

export function hostEnd(io: Server, code: string): void {
  const room = getRoom(code);
  if (!room) return;
  clearPhaseTimer(code);
  room.phase = 'LOBBY';
  room.deadline = null;
  room.game = null;
  setRoom(room);
  emit(io, code);
}

export function hostPlayAgain(io: Server, code: string): void {
  const room = getRoom(code);
  if (!room || room.phase !== 'GAME_OVER') return;
  room.phase = 'LOBBY';
  room.deadline = null;
  room.game = null;
  setRoom(room);
  emit(io, code);
}

// ─── PLAYER LEAVE / DISCONNECT ──────────────────────────────────────────────

export function handlePlayerLeave(io: Server, code: string, playerId: string): void {
  const room = getRoom(code);
  if (!room) return;

  // Host leaving always closes the room for everyone
  if (room.hostId === playerId) {
    clearPhaseTimer(code);
    broadcastClose(io, code, 'The host left — room closed');
    rooms.delete(code);
    return;
  }

  if (room.phase === 'LOBBY' || room.phase === 'GAME_OVER') {
    room.players = room.players.filter((p) => p.id !== playerId);
    if (room.players.length === 0) {
      rooms.delete(code);
      return;
    }
    setRoom(room);
    emit(io, code);
    return;
  }

  // Mid-game non-host: treat as elimination
  if (room.game) {
    const seat = room.game.seats.find((s) => s.playerId === playerId);
    if (seat && seat.alive) {
      seat.alive = false;
      room.game.eliminated.push({ round: room.game.round, playerId, wasImposter: seat.isImposter });
      const win = checkWin(room.game.seats);
      setRoom(room);
      emit(io, code);
      if (win) {
        transitionToGameOver(io, code, win.winner);
      }
    }
  }
}

export function handlePlayerDisconnect(io: Server, code: string, playerId: string): void {
  const room = getRoom(code);
  if (!room) return;

  const player = room.players.find((p) => p.id === playerId);
  if (player) player.connected = false;

  // Host grace period
  if (room.hostId === playerId) {
    setNamedTimer(`${code}:host-grace`, HOST_RECONNECT_GRACE_MS, () => {
      const r = getRoom(code);
      if (!r) return;
      const stillDisconnected = r.players.find((p) => p.id === playerId && !p.connected);
      if (stillDisconnected) {
        const nextHost = r.players
          .filter((p) => p.connected && p.id !== playerId)
          .sort((a, b) => a.joinedAt - b.joinedAt)[0];
        if (nextHost) r.hostId = nextHost.id;
        setRoom(r);
        emit(io, code);
      }
    });
  }

  setRoom(room);
  emit(io, code);
}

export function handlePlayerReconnect(io: Server, code: string, playerId: string): void {
  const room = getRoom(code);
  if (!room) return;
  const player = room.players.find((p) => p.id === playerId);
  if (player) {
    player.connected = true;
    clearNamedTimer(`${code}:host-grace`);
    setRoom(room);
    emit(io, code);
  }
}
