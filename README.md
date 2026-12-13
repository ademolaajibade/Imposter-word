# Imposter Word

A real-time multiplayer word deduction game built for friend groups. One player is secretly given a different word — everyone else gives clues, and the group tries to vote out the imposter before they figure out the real word.

## How to Play

1. One player creates a room and shares the code
2. Everyone joins on their own device
3. Each round, all players receive a secret word — the imposter gets a *different but related* word
4. Players take turns giving one-word clues without revealing their word
5. After clues, the group votes to eliminate who they think the imposter is
6. The imposter wins by staying hidden or correctly guessing the innocent word at the last chance
7. Innocents win by voting out the imposter

## Tech Stack

- **Frontend** — Next.js (React), Tailwind CSS
- **Backend** — Node.js, Socket.IO (real-time WebSocket server)
- **Shared** — TypeScript types package used by both apps
- **Monorepo** — pnpm workspaces

## Project Structure

```
├── apps/
│   ├── web/          # Next.js frontend
│   └── server/       # Socket.IO game server
├── packages/
│   └── shared/       # Shared TypeScript types
```

## Running Locally

```bash
pnpm install
pnpm --filter @imposter-word/shared build

# In one terminal
pnpm --filter @imposter-word/server dev

# In another terminal
pnpm --filter @imposter-word/web dev
```

## Deployment

- **Frontend** → Vercel
- **Server** → Railway (persistent WebSocket server)
