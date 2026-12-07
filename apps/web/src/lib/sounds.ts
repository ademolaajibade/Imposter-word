let _ctx: AudioContext | null = null;
let _enabled = true;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    if (!_ctx) _ctx = new AudioContext();
    if (_ctx.state === 'suspended') _ctx.resume().catch(() => {});
    return _ctx;
  } catch {
    return null;
  }
}

function tone(
  freq: number,
  startOffset: number,
  duration: number,
  vol = 0.22,
  type: OscillatorType = 'sine',
) {
  const c = getCtx();
  if (!c || !_enabled) return;
  try {
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.connect(gain);
    gain.connect(c.destination);
    osc.type = type;
    osc.frequency.setValueAtTime(freq, c.currentTime + startOffset);
    gain.gain.setValueAtTime(vol, c.currentTime + startOffset);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + startOffset + duration);
    osc.start(c.currentTime + startOffset);
    osc.stop(c.currentTime + startOffset + duration + 0.01);
  } catch {}
}

export function playClueSubmit() {
  tone(880, 0, 0.06);
  tone(1100, 0.07, 0.09);
}

export function playVoteConfirm() {
  tone(660, 0, 0.05);
  tone(880, 0.06, 0.09);
}

export function playEliminated(wasImposter: boolean) {
  if (wasImposter) {
    tone(440, 0, 0.1);
    tone(550, 0.11, 0.1);
    tone(660, 0.22, 0.2);
  } else {
    tone(440, 0, 0.12);
    tone(330, 0.15, 0.22);
  }
}

export function playGameOver(winner: 'INNOCENTS' | 'IMPOSTERS') {
  if (winner === 'INNOCENTS') {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.1, 0.18));
  } else {
    [220, 196, 165.41].forEach((f, i) =>
      tone(f, i * 0.14, 0.26, 0.28, 'sawtooth'),
    );
  }
}

export function playTick() {
  tone(1200, 0, 0.03, 0.07, 'square');
}

export function setSoundEnabled(val: boolean) {
  _enabled = val;
}

export function isSoundEnabled() {
  return _enabled;
}
