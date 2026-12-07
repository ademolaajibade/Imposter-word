import type { RandFn } from './deal.js';

export function shuffleTurnOrder(playerIds: string[], rand: RandFn = Math.random.bind(Math) as unknown as RandFn): string[] {
  const arr = [...playerIds];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function shuffleDeterministic(playerIds: string[], rand: RandFn): string[] {
  const arr = [...playerIds];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = rand(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function currentTurnPlayerId(turnOrder: string[], turnIndex: number): string | null {
  return turnOrder[turnIndex] ?? null;
}

export function nextTurnIndex(turnOrder: string[], currentIndex: number): number {
  return currentIndex + 1;
}

export function isTurnOrderComplete(turnOrder: string[], turnIndex: number): boolean {
  return turnIndex >= turnOrder.length;
}
