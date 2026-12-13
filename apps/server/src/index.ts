import { createServer } from 'http';
import { Server } from 'socket.io';
import { setupHandlers } from './handlers.js';
import { rooms } from './store.js';
import { ROOM_IDLE_DELETE_MS } from '@imposter-word/shared';

const PORT = process.env.PORT ?? 3001;
const WEB_URL = process.env.WEB_URL ?? 'http://localhost:3000';

// Allow all origins derived from WEB_URL plus localhost equivalent
const allowedOrigins = Array.from(new Set([
  WEB_URL,
  WEB_URL.replace(/^http:\/\/[^:]+/, 'http://localhost'),
  WEB_URL.replace(/^http:\/\/localhost/, 'http://192.168.1.4'),
  'http://localhost:3000',
]));

const httpServer = createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, rooms: rooms.size }));
  } else {
    res.writeHead(404);
    res.end();
  }
});

const io = new Server(httpServer, {
  cors: {
    origin: allowedOrigins,
    methods: ['GET', 'POST'],
  },
  connectionStateRecovery: { maxDisconnectionDuration: 2 * 60 * 1000 },
});

io.on('connection', (socket) => {
  setupHandlers(io, socket);
});

// Idle room cleanup — every 10 minutes, delete rooms with no connected players for 2h
setInterval(() => {
  const now = Date.now();
  for (const [code, room] of rooms) {
    const hasConnected = room.players.some((p) => p.connected);
    if (!hasConnected) {
      const oldestJoin = Math.min(...room.players.map((p) => p.joinedAt));
      if (now - oldestJoin > ROOM_IDLE_DELETE_MS) {
        rooms.delete(code);
      }
    }
  }
}, 10 * 60 * 1000);

const server = httpServer.listen(PORT, () => {
  console.log(`Imposter Word server running on port ${PORT}`);
});

for (const sig of ['SIGTERM', 'SIGINT']) {
  process.on(sig, () => server.close(() => process.exit(0)));
}
