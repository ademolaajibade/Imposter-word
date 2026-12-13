import { io } from 'socket.io-client';

const URL = 'http://localhost:3001';
const delay = ms => new Promise(r => setTimeout(r, ms));

function connect(name) {
  return new Promise((resolve) => {
    const s = io(URL);
    const state = { socket: s, view: null, token: null, playerId: null };
    s.on('session', d => { state.token = d.token; state.playerId = d.playerId; });
    s.on('state', v => { state.view = v; });
    s.on('connect', () => resolve(state));
  });
}

function emit(state, event, extra = {}) {
  const { code } = state.view;
  state.socket.emit(event, { code, token: state.token, ...extra });
}

async function main() {
  console.log('Connecting 4 players...');
  const [h, p2, p3, p4] = await Promise.all([connect('Host'), connect('Bob'), connect('Caro'), connect('Dave')]);

  // Host creates room
  h.socket.emit('room:create', { name: 'Host' });
  await delay(500);
  const code = h.view.code;
  console.log('Room:', code);

  // Others join
  p2.socket.emit('room:join', { code, name: 'Bob' });
  p3.socket.emit('room:join', { code, name: 'Caro' });
  p4.socket.emit('room:join', { code, name: 'Dave' });
  await delay(500);

  // Sync views
  await new Promise(r => {
    const check = () => {
      if (h.view?.players?.length === 4) return r();
      setTimeout(check, 100);
    };
    check();
  });

  // Start
  emit(h, 'host:start');
  console.log('Started game, phase:', h.view?.phase);
  await delay(500);

  // All mark ready on REVEAL
  await new Promise(r => {
    const check = () => { if (h.view?.phase === 'REVEAL') r(); else setTimeout(check, 100); };
    check();
  });
  console.log('REVEAL phase — marking ready');
  for (const p of [h, p2, p3, p4]) emit(p, 'player:ready');
  await delay(500);

  // Submit clues round 1
  await new Promise(r => {
    const check = () => { if (h.view?.phase === 'CLUES') r(); else setTimeout(check, 100); };
    check();
  });
  console.log('CLUES phase');
  for (const p of [h, p2, p3, p4]) {
    await new Promise(r => {
      const check = () => {
        if (p.view?.currentTurnId === p.playerId) r(); else setTimeout(check, 100);
      };
      check();
    });
    emit(p, 'clue:submit', { text: 'hint' });
    await delay(300);
  }

  // Wait for VOTING
  await new Promise(r => {
    const check = () => { if (h.view?.phase === 'VOTING' || h.view?.phase === 'DISCUSSION') r(); else setTimeout(check, 100); };
    check();
  });
  if (h.view?.phase === 'DISCUSSION') {
    console.log('DISCUSSION — marking ready');
    for (const p of [h, p2, p3, p4]) emit(p, 'player:ready');
    await new Promise(r => {
      const check = () => { if (h.view?.phase === 'VOTING') r(); else setTimeout(check, 100); };
      check();
    });
  }

  // Vote
  console.log('VOTING phase');
  const targets = h.view.players.filter(p => p.id !== h.playerId);
  const target = targets[0].id;
  for (const p of [h, p2, p3, p4]) {
    const myTarget = p.playerId === target ? targets[1].id : target;
    emit(p, 'vote:select', { targetId: myTarget });
    await delay(100);
    emit(p, 'vote:confirm');
    await delay(100);
  }

  // Wait for RESULT
  await new Promise(r => {
    const check = () => { if (h.view?.phase === 'RESULT') r(); else setTimeout(check, 100); };
    check();
  });
  console.log('✅ RESULT phase reached!');
  console.log('Host sees Continue button:', h.view.you.id === h.view.hostId);
  console.log('Phase:', h.view.phase);
  console.log('lastResult eliminated:', h.view.lastResult?.eliminatedId ? 'someone' : 'nobody');

  // Test: host clicks Continue
  emit(h, 'host:next');
  await delay(500);
  console.log('After Continue — phase:', h.view?.phase);

  process.exit(0);
}

main().catch(e => { console.error(e); process.exit(1); });
