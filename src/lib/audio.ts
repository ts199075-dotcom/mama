/**
 * Procedural Web Audio synthesizer for warm celebratory chimes, playful prank pops,
 * candle-lighting tones, and a delicate music-box birthday melody. Zero external files.
 */

let audioCtx: AudioContext | null = null;
let melodyTimers: number[] = [];

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  gainPeak = 0.08,
  type: OscillatorType = 'triangle'
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + startOffset);
  gain.gain.setValueAtTime(0.0001, ctx.currentTime + startOffset);
  gain.gain.exponentialRampToValueAtTime(gainPeak, ctx.currentTime + startOffset + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + startOffset + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + startOffset);
  osc.stop(ctx.currentTime + startOffset + duration + 0.03);
}

/** Playful bouncy prank sound for gift box attempt 1 & 2 */
export function playPrankPop(muted: boolean, attempt: 1 | 2): void {
  if (muted) return;
  const ctx = getCtx();
  if (!ctx) return;

  const base = attempt === 1 ? 320 : 280;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(base, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(base * 2.1, ctx.currentTime + 0.09);
  osc.frequency.exponentialRampToValueAtTime(base * 1.15, ctx.currentTime + 0.22);
  gain.gain.setValueAtTime(0.001, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.11, ctx.currentTime + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.28);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.3);

  // Cheeky descending chime
  playTone(ctx, attempt === 1 ? 660 : 587, 0.14, 0.18, 0.05, 'triangle');
  playTone(ctx, attempt === 1 ? 523 : 494, 0.25, 0.26, 0.05, 'triangle');
}

/** Warm chime when lighting a virtual candle */
export function playCandleChime(muted: boolean, index: number): void {
  if (muted) return;
  const ctx = getCtx();
  if (!ctx) return;
  const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 987.77, 1046.5];
  const freq = scale[index % scale.length];
  playTone(ctx, freq, 0, 0.65, 0.06, 'sine');
  playTone(ctx, freq * 2, 0.02, 0.35, 0.025, 'triangle');
}

/** Magical music-box sparkle reveal + gentle "Happy Birthday" melody on Stage 3 */
export function playBirthdayReveal(muted: boolean): void {
  if (muted) return;
  stopBirthdayMelody();
  const ctx = getCtx();
  if (!ctx) return;

  // Shimmer arpeggio first
  const shimmer = [523.25, 659.25, 783.99, 1046.5, 1318.5];
  shimmer.forEach((f, idx) => {
    playTone(ctx, f, idx * 0.06, 0.8, 0.055, 'sine');
  });

  // Gentle music-box Happy Birthday phrase (in F major for warmth)
  const notes: [number, number, number][] = [
    // [freq, startSec, durSec]
    [392.0, 0.55, 0.28], [392.0, 0.88, 0.18], [440.0, 1.1, 0.45], [392.0, 1.6, 0.45],
    [523.25, 2.1, 0.45], [493.88, 2.6, 0.85],
    [392.0, 3.6, 0.28], [392.0, 3.93, 0.18], [440.0, 4.15, 0.45], [392.0, 4.65, 0.45],
    [587.33, 5.15, 0.45], [523.25, 5.65, 0.85],
    [392.0, 6.65, 0.28], [392.0, 6.98, 0.18], [783.99, 7.2, 0.48], [659.25, 7.72, 0.45],
    [523.25, 8.22, 0.45], [493.88, 8.72, 0.45], [440.0, 9.22, 0.65],
    [698.46, 10.0, 0.28], [698.46, 10.33, 0.18], [659.25, 10.55, 0.45], [523.25, 11.05, 0.45],
    [587.33, 11.55, 0.48], [523.25, 12.1, 1.2],
  ];

  notes.forEach(([freq, t, d]) => {
    const id = window.setTimeout(() => {
      if (!audioCtx) return;
      playTone(audioCtx, freq, 0, d + 0.35, 0.06, 'sine');
      playTone(audioCtx, freq * 2, 0.01, d * 0.7, 0.018, 'triangle');
    }, Math.round(t * 1000));
    melodyTimers.push(id);
  });
}

export function stopBirthdayMelody(): void {
  melodyTimers.forEach((id) => window.clearTimeout(id));
  melodyTimers = [];
}
