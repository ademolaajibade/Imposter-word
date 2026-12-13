'use client';

import { useEffect, useRef, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useGame } from '@/context/GameContext';
import { getSession } from '@/lib/session';
import { JoinScreen } from '@/components/screens/JoinScreen';
import { LobbyScreen } from '@/components/screens/LobbyScreen';
import { RevealScreen } from '@/components/screens/RevealScreen';
import { CluesScreen } from '@/components/screens/CluesScreen';
import { DiscussionScreen } from '@/components/screens/DiscussionScreen';
import { VoteScreen } from '@/components/screens/VoteScreen';
import { ResultScreen } from '@/components/screens/ResultScreen';
import { LastChanceScreen } from '@/components/screens/LastChanceScreen';
import { GameOverScreen } from '@/components/screens/GameOverScreen';
import { SoundToggle } from '@/components/SoundToggle';

export default function GamePage({ params }: { params: { code: string } }) {
  const { code } = params;
  const router = useRouter();
  const searchParams = useSearchParams();
  const { view, connected, joinRoom, error } = useGame();
  const [joinState, setJoinState] = useState<'pending' | 'joining' | 'joined'>('pending');
  const wasJoined = useRef(false);

  useEffect(() => {
    if (joinState !== 'pending') return;
    if (!connected) return; // wait for socket — avoids dropped emit on page reload
    const session = getSession(code);
    if (session) {
      joinRoom(code, { token: session.token });
      setJoinState('joining');
    }
    // No session → show join screen
  }, [code, joinState, joinRoom, connected]);

  // Once we have a view for this room, we're in
  useEffect(() => {
    if (view?.code === code) { setJoinState('joined'); wasJoined.current = true; }
  }, [view, code]);

  // Navigate home when player leaves or room is closed by host
  useEffect(() => {
    if (wasJoined.current && !view) router.push('/');
  }, [view, router]);

  // If the token was rejected, fall back to fresh join screen
  const tokenRejected = joinState === 'joining' && error && !view;

  // Show join screen for: no saved session, or rejected token
  if (joinState === 'pending' || tokenRejected) {
    const defaultName = searchParams.get('name') ?? '';
    return (
      <JoinScreen
        code={code}
        defaultName={defaultName}
        onJoining={() => setJoinState('joining')}
      />
    );
  }

  // Waiting for state to arrive
  if (!view || view.code !== code) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-zinc-950 text-zinc-400">
        {error
          ? <div className="text-center px-6"><p className="text-red-400 text-lg font-semibold mb-2">Could not join</p><p>{error}</p></div>
          : <p>Joining room <span className="text-amber-400 font-mono font-bold">{code}</span>…</p>
        }
      </div>
    );
  }

  // Route to the correct screen (SoundToggle floats top-right on all in-game screens)
  const screen = (() => {
    switch (view.phase) {
      case 'LOBBY':       return <LobbyScreen />;
      case 'REVEAL':      return <RevealScreen />;
      case 'CLUES':       return <CluesScreen />;
      case 'DISCUSSION':  return <DiscussionScreen />;
      case 'VOTING':
      case 'REVOTE':      return <VoteScreen />;
      case 'RESULT':      return <ResultScreen />;
      case 'LAST_CHANCE': return <LastChanceScreen />;
      case 'GAME_OVER':   return <GameOverScreen />;
      default:            return null;
    }
  })();

  return (
    <div className="relative">
      <div className="absolute top-4 right-4 z-50">
        <SoundToggle />
      </div>
      {screen}
    </div>
  );
}
