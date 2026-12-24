// Feedback sounds synthesised with WebAudio (no audio files) and vibration.
import { getState } from './store';

let ctx: AudioContext | null = null;
function ac(): AudioContext | null {
  try {
    const C = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx ??= new C();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch { return null; }
}
function tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', gain = 0.18) {
  const c = ac();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  const t0 = c.currentTime + start;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(c.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}
const on = () => getState().settings.sound;
const buzz = (p: number | number[]) => { if (getState().settings.vibrate && navigator.vibrate) navigator.vibrate(p); };

export const sfx = {
  /** Two bright notes going up (a pentatonic step: G5 → D6). */
  right() { if (on()) { tone(784, 0, 0.12, 'triangle'); tone(1175, 0.09, 0.22, 'triangle'); } buzz(25); },
  /** A soft low double tone. */
  wrong() { if (on()) { tone(220, 0, 0.16, 'square', 0.07); tone(196, 0.14, 0.22, 'square', 0.07); } buzz([60, 40, 60]); },
  tap() { if (on()) tone(660, 0, 0.05, 'sine', 0.06); },
  /** Pentatonic arpeggio C-D-E-G-C. */
  done() { if (on()) [523, 587, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.25, 'triangle', 0.14)); buzz([30, 50, 30]); },
};
