'use client';

import {
  createContext, useContext, useEffect, useRef, useState, type ReactNode,
} from 'react';
import { io, type Socket } from 'socket.io-client';
import type { PlayerView, RoomSettings } from '@imposter-word/shared';
import {
  S_SESSION, S_STATE, S_ERROR,
  C_ROOM_CREATE, C_ROOM_JOIN, C_ROOM_LEAVE,
  C_HOST_KICK, C_HOST_SETTINGS, C_HOST_START, C_HOST_END, C_HOST_NEXT, C_HOST_PLAY_AGAIN,
  C_HOST_SKIP_WORD,
  C_PLAYER_READY, C_CLUE_SUBMIT, C_VOTE_SELECT, C_VOTE_CONFIRM, C_GUESS_SUBMIT,
} from '@imposter-word/shared';
import { getSession, saveSession, clearSession } from '@/lib/session';

interface GameContextValue {
  view: PlayerView | null;
  connected: boolean;
  error: string | null;
  clearError: () => void;
  createRoom: (name: string) => void;
  joinRoom: (code: string, payload: { name: string } | { token: string }) => void;
  leaveRoom: () => void;
  kickPlayer: (playerId: string) => void;
  updateSettings: (settings: RoomSettings) => void;
  startGame: () => void;
  endGame: () => void;
  advanceResult: () => void;
  playAgain: () => void;
  skipWord: () => void;
  markReady: () => void;
  submitClue: (text: string) => void;
  selectVote: (targetId: string) => void;
  confirmVote: () => void;
  submitGuess: (text: string) => void;
}

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const socketRef = useRef<Socket | null>(null);
  const [view, setView] = useState<PlayerView | null>(null);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pendingSession = useRef<{ playerId: string; token: string } | null>(null);

  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_SERVER_URL ?? 'http://localhost:3001';
    const s = io(url, { autoConnect: true });

    s.on('connect', () => setConnected(true));
    s.on('disconnect', () => setConnected(false));

    s.on(S_SESSION, (session: { playerId: string; token: string }) => {
      pendingSession.current = session;
    });

    s.on(S_STATE, (v: PlayerView) => {
      if (pendingSession.current) {
        saveSession(v.code, pendingSession.current);
        pendingSession.current = null;
      }
      setView(v);
      setError(null);
    });

    s.on(S_ERROR, (e: { code: string; message: string }) => {
      if (e.code === 'OTHER_TAB') setView(null);
      if (e.code === 'ROOM_CLOSED') {
        setView((prev) => { if (prev?.code) clearSession(prev.code); return null; });
      }
      setError(e.message);
    });

    socketRef.current = s;
    return () => { s.disconnect(); };
  }, []);

  function emitAuth(event: string, extra?: object) {
    const s = socketRef.current;
    const code = view?.code;
    if (!s || !code) return;
    const session = getSession(code);
    if (!session) return;
    s.emit(event, { code, token: session.token, ...extra });
  }

  const value: GameContextValue = {
    view,
    connected,
    error,
    clearError: () => setError(null),
    createRoom: (name) => socketRef.current?.emit(C_ROOM_CREATE, { name }),
    joinRoom: (code, payload) => socketRef.current?.emit(C_ROOM_JOIN, { code, ...payload }),
    leaveRoom: () => {
      const code = view?.code;
      emitAuth(C_ROOM_LEAVE);
      if (code) clearSession(code);
      setView(null);
    },
    kickPlayer: (playerId) => emitAuth(C_HOST_KICK, { playerId }),
    updateSettings: (settings) => emitAuth(C_HOST_SETTINGS, settings),
    startGame: () => emitAuth(C_HOST_START),
    endGame: () => emitAuth(C_HOST_END),
    advanceResult: () => emitAuth(C_HOST_NEXT),
    playAgain: () => emitAuth(C_HOST_PLAY_AGAIN),
    skipWord: () => emitAuth(C_HOST_SKIP_WORD),
    markReady: () => emitAuth(C_PLAYER_READY),
    submitClue: (text) => emitAuth(C_CLUE_SUBMIT, { text }),
    selectVote: (targetId) => emitAuth(C_VOTE_SELECT, { targetId }),
    confirmVote: () => emitAuth(C_VOTE_CONFIRM),
    submitGuess: (text) => emitAuth(C_GUESS_SUBMIT, { text }),
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used within GameProvider');
  return ctx;
}
