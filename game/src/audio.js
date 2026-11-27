// Tiny synthesized sound: no audio files, no network, just WebAudio oscillators.
// Every effect is a short chirp or thud so a narrow escape reads in the ears too.
export function createAudio() {
  return { context: null, muted: false };
}

function context(audio) {
  if (!audio.context) {
    try {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      audio.context = new Ctor();
    } catch {
      return null;
    }
  }
  if (audio.context && audio.context.state === 'suspended') audio.context.resume();
  return audio.context;
}

function tone(audio, frequency, duration, type, volume, slideTo) {
  if (audio.muted) return;
  const ctx = context(audio);
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, now);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playJump(audio) { tone(audio, 520, 0.12, 'sine', 0.12, 880); }
export function playFlap(audio) { tone(audio, 380, 0.10, 'triangle', 0.10, 620); }
export function playDash(audio) { tone(audio, 300, 0.16, 'sawtooth', 0.07, 900); }
export function playCorn(audio) { tone(audio, 880, 0.09, 'square', 0.06, 1320); }
export function playFeather(audio) { tone(audio, 660, 0.22, 'sine', 0.10, 1320); }
export function playPie(audio) { tone(audio, 523, 0.3, 'triangle', 0.10, 784); }
export function playHit(audio) { tone(audio, 180, 0.25, 'sawtooth', 0.14, 60); }
export function playCaught(audio) {
  tone(audio, 392, 0.22, 'sawtooth', 0.12, 370);
  setTimeout(() => tone(audio, 311, 0.3, 'sawtooth', 0.12, 262), 180);
  setTimeout(() => tone(audio, 233, 0.5, 'sawtooth', 0.12, 175), 360);
}
export function playEscaped(audio) {
  [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(audio, f, 0.25, 'triangle', 0.10), i * 110));
}
export function playStage(audio) { tone(audio, 440, 0.15, 'triangle', 0.08, 660); }
