import type { Server } from 'socket.io';

/** One active phase timer per room. */
const phaseTimers = new Map<string, ReturnType<typeof setTimeout>>();

/** Secondary timers keyed by arbitrary label (e.g. host-grace). */
const namedTimers = new Map<string, ReturnType<typeof setTimeout>>();

export function setPhaseTimer(
  _io: Server,
  code: string,
  ms: number,
  onExpire: () => void,
): void {
  clearPhaseTimer(code);
  phaseTimers.set(code, setTimeout(onExpire, ms));
}

export function clearPhaseTimer(code: string): void {
  const t = phaseTimers.get(code);
  if (t !== undefined) {
    clearTimeout(t);
    phaseTimers.delete(code);
  }
}

export function setNamedTimer(key: string, ms: number, cb: () => void): void {
  clearNamedTimer(key);
  namedTimers.set(key, setTimeout(cb, ms));
}

export function clearNamedTimer(key: string): void {
  const t = namedTimers.get(key);
  if (t !== undefined) {
    clearTimeout(t);
    namedTimers.delete(key);
  }
}
