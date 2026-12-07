import type { Metadata, Viewport } from 'next';
import './globals.css';
import { GameProvider } from '@/context/GameContext';
import { ConnectionBanner } from '@/components/ConnectionBanner';

export const metadata: Metadata = {
  title: 'Imposter Word',
  description: 'Find the imposter before they fool you.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="max-w-lg mx-auto">
        <GameProvider>
          <ConnectionBanner />
          {children}
        </GameProvider>
      </body>
    </html>
  );
}
