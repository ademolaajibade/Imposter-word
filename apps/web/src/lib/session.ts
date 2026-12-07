const KEY = (code: string) => `iw_session_${code}`;

export interface Session {
  playerId: string;
  token: string;
}

export function getSession(code: string): Session | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(KEY(code));
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

export function saveSession(code: string, session: Session): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(KEY(code), JSON.stringify(session));
}

export function clearSession(code: string): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(KEY(code));
}
