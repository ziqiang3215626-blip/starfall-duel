// Tiny WebAudio synth for Starfall Duel: card plays, strikes, spells, fanfares.
// Lazily created on first user gesture; silently absent where unsupported.

let ctx = null;
let muted = false;

function ensure() {
  if (ctx || muted) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  } catch { ctx = null; }
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, when = 0, slideTo = null) {
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  select() { tone(660, 0.07, 'triangle', 0.06); },
  play() { tone(392, 0.12, 'triangle', 0.1); tone(587, 0.14, 'triangle', 0.1, 0.07); },
  spell() { tone(880, 0.2, 'sine', 0.1, 0, 1320); },
  attack() { tone(220, 0.12, 'sawtooth', 0.07, 0, 110); },
  hit() { tone(140, 0.16, 'square', 0.09, 0, 70); },
  death() { tone(330, 0.3, 'triangle', 0.1, 0, 82); },
  heal() { tone(523, 0.16, 'sine', 0.09); tone(784, 0.2, 'sine', 0.09, 0.1); },
  draw() { tone(740, 0.06, 'triangle', 0.05); },
  turn() { tone(494, 0.1, 'triangle', 0.08); tone(659, 0.12, 'triangle', 0.08, 0.08); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.24, 'triangle', 0.11, i * 0.13)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.28, 'triangle', 0.1, i * 0.15)); },
  toggleMute() { muted = !muted; return muted; },
  get muted() { return muted; },
};
