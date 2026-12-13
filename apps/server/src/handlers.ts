import type { Server, Socket } from 'socket.io';
import { z } from 'zod';
import {
  S_SESSION, S_ERROR,
  C_ROOM_CREATE, C_ROOM_JOIN, C_ROOM_LEAVE,
  C_HOST_KICK, C_HOST_SETTINGS, C_HOST_START, C_HOST_END, C_HOST_NEXT, C_HOST_PLAY_AGAIN,
  C_HOST_SKIP_WORD,
  C_PLAYER_READY, C_CLUE_SUBMIT, C_VOTE_SELECT, C_VOTE_CONFIRM, C_GUESS_SUBMIT,
  RoomCodeSchema, NameSchema, HostSettingsSchema,
  MIN_PLAYERS, MAX_PLAYERS,
} from '@imposter-word/shared';
import {
  getRoom, setRoom, rooms,
  linkSocket, unlinkSocket, socketMeta,
  getPlayerSocketId,
} from './store.js';
import { generateToken, hashToken, generatePlayerId, generateRoomCode } from './tokens.js';
import { broadcastRoom } from './broadcast.js';
import {
  startGame, playerReady, submitClue,
  selectVote, confirmVote, submitGuess,
  hostEnd, hostNext, hostPlayAgain, hostSkipWord,
  handlePlayerLeave, handlePlayerDisconnect, handlePlayerReconnect,
} from './phases.js';
import { validateClue } from './engine/clues.js';
import type { Room } from './engine/types.js';

// ─── rate limiters ──────────────────────────────────────────────────────────

const socketEvents = new Map<string, { count: number; resetAt: number }>();
const joinAttempts = new Map<string, { count: number; resetAt: number }>();

function checkEventRate(socketId: string): boolean {
  const now = Date.now();
  const e = socketEvents.get(socketId) ?? { count: 0, resetAt: now + 1000 };
  if (now > e.resetAt) { e.count = 0; e.resetAt = now + 1000; }
  e.count++;
  socketEvents.set(socketId, e);
  return e.count <= 20;
}

function checkJoinRate(ip: string): boolean {
  const now = Date.now();
  const e = joinAttempts.get(ip) ?? { count: 0, resetAt: now + 60_000 };
  if (now > e.resetAt) { e.count = 0; e.resetAt = now + 60_000; }
  e.count++;
  joinAttempts.set(ip, e);
  return e.count <= 10;
}

// ─── auth helper ────────────────────────────────────────────────────────────

function auth(data: unknown): { room: Room; playerId: string } | null {
  const parsed = z.object({ code: RoomCodeSchema, token: z.string().length(32) }).safeParse(data);
  if (!parsed.success) return null;
  const room = getRoom(parsed.data.code);
  if (!room) return null;
  const tokenHash = hashToken(parsed.data.token);
  const player = room.players.find((p) => p.tokenHash === tokenHash);
  if (!player) return null;
  return { room, playerId: player.id };
}

function err(socket: Socket, code: string, message: string): void {
  socket.emit(S_ERROR, { code, message });
}

// ─── setup ──────────────────────────────────────────────────────────────────

export function setupHandlers(io: Server, socket: Socket): void {
  const ip = socket.handshake.address;

  function rateGuard(): boolean {
    if (!checkEventRate(socket.id)) {
      socket.disconnect(true);
      return false;
    }
    return true;
  }

  // ── room:create ──────────────────────────────────────────────────────────
  socket.on(C_ROOM_CREATE, (data: unknown) => {
    if (!rateGuard()) return;
    if (!checkJoinRate(ip)) return err(socket, 'RATE_LIMIT', 'Too many attempts');

    const parsed = z.object({ name: NameSchema }).safeParse(data);
    if (!parsed.success) return err(socket, 'INVALID', parsed.error.issues[0].message);

    const code = generateRoomCode(new Set(rooms.keys()));
    const token = generateToken();
    const playerId = generatePlayerId();

    const room: Room = {
      code,
      hostId: playerId,
      players: [{
        id: playerId,
        tokenHash: hashToken(token),
        name: parsed.data.name,
        connected: true,
        joinedAt: Date.now(),
        score: 0,
      }],
      settings: { clueSec: 25, discussSec: 90, category: 'All', imposters: 'auto' },
      usedPairIds: [],
      phase: 'LOBBY',
      deadline: null,
      game: null,
    };

    setRoom(room);
    linkSocket(socket.id, code, playerId);
    socket.emit(S_SESSION, { playerId, token });
    broadcastRoom(io, code);
  });

  // ── room:join ────────────────────────────────────────────────────────────
  socket.on(C_ROOM_JOIN, (data: unknown) => {
    if (!rateGuard()) return;
    if (!checkJoinRate(ip)) return err(socket, 'RATE_LIMIT', 'Too many attempts');

    // Reconnect path
    const reconnectParsed = z.object({ code: RoomCodeSchema, token: z.string().length(32) }).safeParse(data);
    if (reconnectParsed.success) {
      const { code, token } = reconnectParsed.data;
      const room = getRoom(code);
      if (room) {
        const tokenHash = hashToken(token);
        const player = room.players.find((p) => p.tokenHash === tokenHash);
        if (player) {
          // Kick old tab if present
          const oldSid = getPlayerSocketId(code, player.id);
          if (oldSid && oldSid !== socket.id) {
            io.to(oldSid).emit(S_ERROR, { code: 'OTHER_TAB', message: 'Opened in another tab' });
          }
          linkSocket(socket.id, code, player.id);
          handlePlayerReconnect(io, code, player.id);
          socket.emit(S_SESSION, { playerId: player.id, token });
          return;
        }
      }
    }

    // Fresh join
    const freshParsed = z.object({ code: RoomCodeSchema, name: NameSchema }).safeParse(data);
    if (!freshParsed.success) return err(socket, 'INVALID', freshParsed.error.issues[0].message);

    const { code, name } = freshParsed.data;
    const room = getRoom(code);
    if (!room) return err(socket, 'NOT_FOUND', 'Room not found');
    if (room.phase !== 'LOBBY') return err(socket, 'IN_PROGRESS', 'Game in progress, join when it ends');
    if (room.players.length >= MAX_PLAYERS) return err(socket, 'FULL', 'Room is full');

    const existing = room.players.find((p) => p.name.toLowerCase() === name.toLowerCase());
    if (existing) return err(socket, 'NAME_TAKEN', 'That name is taken');

    const token = generateToken();
    const playerId = generatePlayerId();
    room.players.push({
      id: playerId,
      tokenHash: hashToken(token),
      name,
      connected: true,
      joinedAt: Date.now(),
      score: 0,
    });

    setRoom(room);
    linkSocket(socket.id, code, playerId);
    socket.emit(S_SESSION, { playerId, token });
    broadcastRoom(io, code);
  });

  // ── room:leave ───────────────────────────────────────────────────────────
  socket.on(C_ROOM_LEAVE, (data: unknown) => {
    if (!rateGuard()) return;
    const a = auth(data);
    if (!a) return;
    unlinkSocket(socket.id);
    handlePlayerLeave(io, a.room.code, a.playerId);
  });

  // ── host:kick ────────────────────────────────────────────────────────────
  socket.on(C_HOST_KICK, (data: unknown) => {
    if (!rateGuard()) return;
    const a = auth(data);
    if (!a) return;
    if (a.room.hostId !== a.playerId) return err(socket, 'NOT_HOST', 'Only the host can kick');
    if (a.room.phase !== 'LOBBY') return err(socket, 'WRONG_PHASE', 'Can only kick in lobby');

    const parsed = z.object({ playerId: z.string() }).safeParse(data);
    if (!parsed.success) return;
    const { playerId: targetId } = parsed.data;
    if (targetId === a.playerId) return;

    const room = a.room;
    room.players = room.players.filter((p) => p.id !== targetId);
    setRoom(room);
    broadcastRoom(io, room.code);
  });

  // ── host:settings ────────────────────────────────────────────────────────
  socket.on(C_HOST_SETTINGS, (data: unknown) => {
    if (!rateGuard()) return;
    const a = auth(data);
    if (!a) return;
    if (a.room.hostId !== a.playerId) return err(socket, 'NOT_HOST', 'Only the host can change settings');
    if (a.room.phase !== 'LOBBY') return;

    const parsed = HostSettingsSchema.safeParse(data);
    if (!parsed.success) return;

    const room = a.room;
    room.settings = parsed.data;
    setRoom(room);
    broadcastRoom(io, room.code);
  });

  // ── host:start ───────────────────────────────────────────────────────────
  socket.on(C_HOST_START, (data: unknown) => {
    if (!rateGuard()) return;
    const a = auth(data);
    if (!a) return;
    if (a.room.hostId !== a.playerId) return err(socket, 'NOT_HOST', 'Only the host can start');
    if (a.room.phase !== 'LOBBY') return err(socket, 'WRONG_PHASE', 'Already started');
    if (a.room.players.length < MIN_PLAYERS) return err(socket, 'TOO_FEW', `Need at least ${MIN_PLAYERS} players`);
    startGame(io, a.room.code);
  });

  // ── host:next ────────────────────────────────────────────────────────────
  socket.on(C_HOST_NEXT, (data: unknown) => {
    if (!rateGuard()) return;
    const a = auth(data);
    if (!a) return;
    if (a.room.hostId !== a.playerId) return err(socket, 'NOT_HOST', 'Only the host can advance');
    hostNext(io, a.room.code);
  });

  // ── host:end ─────────────────────────────────────────────────────────────
  socket.on(C_HOST_END, (data: unknown) => {
    if (!rateGuard()) return;
    const a = auth(data);
    if (!a) return;
    if (a.room.hostId !== a.playerId) return err(socket, 'NOT_HOST', 'Only the host can end the game');
    hostEnd(io, a.room.code);
  });

  // ── host:playAgain ───────────────────────────────────────────────────────
  socket.on(C_HOST_PLAY_AGAIN, (data: unknown) => {
    if (!rateGuard()) return;
    const a = auth(data);
    if (!a) return;
    if (a.room.hostId !== a.playerId) return err(socket, 'NOT_HOST', 'Only the host can restart');
    hostPlayAgain(io, a.room.code);
  });

  // ── host:skipWord ────────────────────────────────────────────────────────
  socket.on(C_HOST_SKIP_WORD, (data: unknown) => {
    if (!rateGuard()) return;
    const a = auth(data);
    if (!a) return;
    if (a.room.hostId !== a.playerId) return err(socket, 'NOT_HOST', 'Only the host can skip the word');
    if (a.room.phase !== 'CLUES' && a.room.phase !== 'REVEAL') return err(socket, 'WRONG_PHASE', 'Can only skip during reveal or clues');
    hostSkipWord(io, a.room.code);
  });

  // ── player:ready ─────────────────────────────────────────────────────────
  socket.on(C_PLAYER_READY, (data: unknown) => {
    if (!rateGuard()) return;
    const a = auth(data);
    if (!a) return;
    if (a.room.phase !== 'REVEAL' && a.room.phase !== 'DISCUSSION') return;
    playerReady(io, a.room.code, a.playerId);
  });

  // ── clue:submit ──────────────────────────────────────────────────────────
  socket.on(C_CLUE_SUBMIT, (data: unknown) => {
    if (!rateGuard()) return;
    const a = auth(data);
    if (!a) return;
    if (a.room.phase !== 'CLUES') return;

    const parsed = z.object({ text: z.string() }).safeParse(data);
    if (!parsed.success) return;

    const game = a.room.game;
    if (!game) return;
    if (game.turnOrder[game.turnIndex] !== a.playerId) return err(socket, 'NOT_YOUR_TURN', 'Not your turn');

    const seat = game.seats.find((s) => s.playerId === a.playerId)!;
    const validation = validateClue(parsed.data.text, seat.word);
    if (!validation.valid) return err(socket, 'INVALID_CLUE', validation.reason!);

    submitClue(io, a.room.code, a.playerId, parsed.data.text);
  });

  // ── vote:select ──────────────────────────────────────────────────────────
  socket.on(C_VOTE_SELECT, (data: unknown) => {
    if (!rateGuard()) return;
    const a = auth(data);
    if (!a) return;
    if (a.room.phase !== 'VOTING' && a.room.phase !== 'REVOTE') return;

    const parsed = z.object({ targetId: z.string() }).safeParse(data);
    if (!parsed.success) return;
    selectVote(io, a.room.code, a.playerId, parsed.data.targetId);
  });

  // ── vote:confirm ─────────────────────────────────────────────────────────
  socket.on(C_VOTE_CONFIRM, (data: unknown) => {
    if (!rateGuard()) return;
    const a = auth(data);
    if (!a) return;
    if (a.room.phase !== 'VOTING' && a.room.phase !== 'REVOTE') return;
    confirmVote(io, a.room.code, a.playerId);
  });

  // ── guess:submit ─────────────────────────────────────────────────────────
  socket.on(C_GUESS_SUBMIT, (data: unknown) => {
    if (!rateGuard()) return;
    const a = auth(data);
    if (!a) return;
    if (a.room.phase !== 'LAST_CHANCE') return;

    const parsed = z.object({ text: z.string().min(1).max(60) }).safeParse(data);
    if (!parsed.success) return;

    const game = a.room.game;
    if (!game || game.lastChancePlayerId !== a.playerId) return;
    submitGuess(io, a.room.code, a.playerId, parsed.data.text);
  });

  // ── disconnect ───────────────────────────────────────────────────────────
  socket.on('disconnect', () => {
    socketEvents.delete(socket.id);
    const meta = socketMeta.get(socket.id);
    if (meta) {
      unlinkSocket(socket.id);
      handlePlayerDisconnect(io, meta.roomCode, meta.playerId);
    }
  });
}
