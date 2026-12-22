// audio.js — tiny synthesized sounds: clicks, locks, the clock's chime.
// No files, no network; starts only after the first user gesture.

let ctx = null;

function ensure() {
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.12) {
  const ac = ensure();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const start = ac.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  amp.gain.setValueAtTime(gain, start);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(start);
  osc.stop(start + dur + 0.02);
}

export const sfx = {
  click() { tone(660, 0, 0.07, 'triangle', 0.06); },
  pickup() { tone(880, 0, 0.12, 'sine', 0.1); tone(1320, 0.08, 0.16, 'sine', 0.08); },
  unlock() {
    tone(392, 0, 0.14, 'square', 0.05);
    tone(587, 0.1, 0.2, 'square', 0.05);
    tone(784, 0.2, 0.3, 'sine', 0.1);
  },
  denied() { tone(160, 0, 0.22, 'sawtooth', 0.07); tone(140, 0.12, 0.26, 'sawtooth', 0.06); },
  keypad() { tone(1046, 0, 0.08, 'sine', 0.08); },
  dial() { tone(520, 0, 0.06, 'triangle', 0.07); },
  chime() {
    for (const [i, f] of [659, 523, 587, 392].entries()) tone(f, i * 0.34, 0.9, 'sine', 0.13);
    tone(1318, 1.4, 1.2, 'sine', 0.07);
  },
  escape() {
    for (const [i, f] of [523, 659, 784, 1046].entries()) tone(f, i * 0.16, 0.7, 'triangle', 0.11);
  },
};
