import type { Server } from 'socket.io';
import { S_STATE, S_ERROR } from '@imposter-word/shared';
import { getRoom, getPlayerSocketId } from './store.js';
import { buildPlayerView } from './engine/views.js';

export function broadcastRoom(io: Server, code: string): void {
  const room = getRoom(code);
  if (!room) return;
  for (const player of room.players) {
    const sid = getPlayerSocketId(code, player.id);
    if (sid) {
      io.to(sid).emit(S_STATE, buildPlayerView(room, player.id));
    }
  }
}

export function broadcastClose(io: Server, code: string, message: string): void {
  const room = getRoom(code);
  if (!room) return;
  for (const player of room.players) {
    const sid = getPlayerSocketId(code, player.id);
    if (sid) {
      io.to(sid).emit(S_ERROR, { code: 'ROOM_CLOSED', message });
    }
  }
}
