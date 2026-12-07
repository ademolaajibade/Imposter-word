import type { Room } from './engine/types.js';

/** All mutable server state lives here — one process, one Map. */
export const rooms = new Map<string, Room>();

/** socket.id → { playerId, roomCode } */
export const socketMeta = new Map<string, { playerId: string; roomCode: string }>();

/** `${roomCode}:${playerId}` → socket.id */
export const playerSocket = new Map<string, string>();

export function getRoom(code: string): Room | undefined {
  return rooms.get(code);
}

export function setRoom(room: Room): void {
  rooms.set(room.code, room);
}

export function getPlayerSocketId(roomCode: string, playerId: string): string | undefined {
  return playerSocket.get(`${roomCode}:${playerId}`);
}

export function linkSocket(socketId: string, roomCode: string, playerId: string): void {
  socketMeta.set(socketId, { playerId, roomCode });
  playerSocket.set(`${roomCode}:${playerId}`, socketId);
}

export function unlinkSocket(socketId: string): void {
  const meta = socketMeta.get(socketId);
  if (meta) playerSocket.delete(`${meta.roomCode}:${meta.playerId}`);
  socketMeta.delete(socketId);
}
