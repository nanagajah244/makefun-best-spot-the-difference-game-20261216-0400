// CHRONO VAULT — generated WebAudio chimes. No audio files, no network.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, start, length, type, gainPeak) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const t0 = ac.currentTime + start;
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(gainPeak, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + length + 0.05);
}

// A find rings a bell whose pitch climbs with the combo streak.
export function playFind(combo) {
  const base = 660 * Math.pow(2, Math.min(combo, 11) / 12);
  tone(base, 0, 0.34, "sine", 0.16);
  tone(base * 2, 0.02, 0.22, "sine", 0.06);
  tone(base * 1.5, 0.07, 0.28, "triangle", 0.08);
}

export function playStrike() {
  tone(140, 0, 0.22, "sawtooth", 0.07);
  tone(98, 0.05, 0.26, "square", 0.045);
}

export function playHint() {
  tone(880, 0, 0.16, "sine", 0.08);
  tone(1174, 0.1, 0.2, "sine", 0.08);
}

export function playRoomClear() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.4, "triangle", 0.12));
}

export function playVictory() {
  [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) =>
    tone(f, i * 0.14, 0.5, "triangle", 0.13));
}

export function playTick() { tone(1568, 0, 0.05, "sine", 0.03); }
