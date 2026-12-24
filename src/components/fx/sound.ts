import { getAudio } from '@/lib/beep';
import type { Part } from './frame';
import type { FxStyle } from './ready';

/* Sonidos propios, sintetizados al momento: ruido filtrado (viento, golpes, vapor, agua) y tonos (metal, chispa). */

/** Ruido: [‘n’, inicio, duración, filtro inicial Hz, final Hz, volumen, resonancia]. Tono: [forma, inicio, duración, Hz inicial, final, volumen]. */
type Note = ['n', number, number, number, number, number, number?] | [OscillatorType, number, number, number, number, number];

const swish = (at: number, v = 0.5): Note[] => [['n', at, 0.26, 900, 5200, v, 1.6]];
const boom = (at: number, v = 0.9): Note[] => [['sine', at, 0.7, 120, 32, v], ['n', at, 0.55, 900, 90, v * 0.8]];
const steel = (at: number, v = 0.16): Note[] => [['triangle', at, 0.9, 2637, 2600, v], ['sine', at, 0.7, 3951, 3920, v * 0.7], ['n', at, 0.09, 6000, 7000, v * 2, 2]];
const zap = (at: number, v = 0.16): Note[] => [['sawtooth', at, 0.12, 1800, 140, v], ['n', at, 0.24, 5200, 1500, v * 2.4, 0.8], ['sawtooth', at + 0.09, 0.1, 2400, 220, v * 0.7]];
const air = (at: number, len: number, a: number, b: number, v = 0.35): Note[] => [['n', at, len, a, b, v, 0.7]];
const bell = (at: number, v = 0.16): Note[] => [['sine', at, 1.2, 1046, 1046, v], ['sine', at, 0.9, 1568, 1568, v * 0.6], ['sine', at, 0.6, 2093, 2093, v * 0.4]];

const SOUNDS: Record<FxStyle, Record<Part, Note[]>> = {
  titanes: { set: [...boom(0, 0.7), ...air(0.05, 0.6, 3000, 900, 0.2)], climax: [...zap(0.2, 0.22), ...boom(0.28), ...air(0.4, 1.3, 500, 2600, 0.3), ...boom(0.76, 0.7), ...boom(0.94, 0.7), ['sawtooth', 1.05, 0.8, 58, 44, 0.3], ...boom(1.86, 1), ...air(1.9, 0.9, 2600, 300, 0.5)], start: [...air(0, 0.6, 400, 2600), ...boom(0.42)], rest: air(0, 0.6, 1200, 4200, 0.35), view: air(0, 0.3, 1500, 4000, 0.12), enter: [...boom(0.03), ...air(0.15, 0.8, 3200, 500)] },
  berserk: { set: [...swish(0), ...steel(0.08)], climax: [...air(0, 1.4, 90, 500, 0.5), ['sawtooth', 0.6, 1, 55, 49, 0.22], ...air(0.7, 0.6, 5200, 6400, 0.12), ...swish(1.62, 0.8), ...steel(1.72, 0.26), ...boom(1.74)], start: [...swish(0.14), ...boom(0.4), ...steel(0.4, 0.22)], rest: [...boom(0, 0.5), ...boom(0.22, 0.4)], view: swish(0, 0.14), enter: [...swish(0.36, 0.7), ...steel(0.42, 0.2)] },
  uchiha: { set: [...air(0, 0.5, 500, 2400, 0.45), ['sine', 0, 0.35, 300, 900, 0.12]], climax: [...boom(0.16, 0.4), ['sine', 0.5, 0.82, 140, 980, 0.2], ...boom(1.32), ...air(1.34, 1.2, 2600, 260, 0.5), ['triangle', 1.32, 1, 220, 207, 0.2]], start: [...air(0.2, 1, 300, 1800, 0.7), ...boom(0.36, 0.7)], rest: [['sine', 0, 0.5, 440, 880, 0.18], ...air(0, 0.4, 700, 2000, 0.25)], view: air(0, 0.3, 900, 2600, 0.12), enter: [...boom(0.05, 0.5), ...air(0.3, 0.7, 2400, 300, 0.5)] },
  uzumaki: { set: [...air(0, 0.34, 700, 3800, 0.4), ...boom(0.32, 0.6)], climax: [...air(0, 1.4, 300, 4600, 0.5), ['sine', 0.1, 1.3, 180, 1100, 0.16], ...boom(1.42, 1), ...air(1.45, 1, 3600, 300, 0.5)], start: [['n', 0.3, 0.3, 1200, 500, 0.7], ...boom(0.36, 0.5), ['triangle', 0.4, 0.4, 523, 1046, 0.18]], rest: [['triangle', 0, 0.16, 659, 659, 0.2], ['triangle', 0.16, 0.3, 988, 988, 0.2]], view: air(0, 0.3, 1200, 3800, 0.14), enter: [...air(0, 0.44, 400, 4200, 0.4), ...boom(0.42, 0.7)] },
  zoro: { set: [...swish(0), ...swish(0.08), ...swish(0.16), ...steel(0.18, 0.12)], climax: [...steel(0.28), ...steel(0.45), ...steel(0.62), ...air(0.65, 0.55, 300, 2200, 0.4), ...swish(1.52, 0.7), ...swish(1.59, 0.7), ...swish(1.66, 0.7), ...steel(1.78, 0.26), ...boom(1.78, 0.6)], start: [...steel(0.1, 0.14), ...swish(0.46, 0.6), ...swish(0.54, 0.6), ...steel(0.58, 0.2)], rest: [...swish(0, 0.4), ...swish(0.1, 0.4)], view: swish(0, 0.14), enter: [...swish(0.36, 0.6), ...swish(0.44, 0.6), ...steel(0.46, 0.16)] },
  piratas: { set: boom(0.13, 0.9), climax: [...air(0, 0.9, 200, 1400, 0.6), ...boom(0.86, 0.7), ...air(0.88, 0.9, 3800, 500, 0.5), ...boom(1.86, 0.8), ...bell(1.95, 0.1), ...bell(2.08, 0.1), ...bell(2.2, 0.08)], start: [...boom(0.34), ...boom(0.41, 0.7), ...boom(0.48, 0.7), ...air(0.5, 0.8, 500, 1500, 0.3)], rest: [...bell(0, 0.2), ...bell(0.2, 0.2)], view: air(0, 0.32, 600, 2200, 0.14), enter: [...air(0, 0.5, 300, 2400, 0.5), ...air(0.5, 0.5, 2600, 400, 0.4)] },
  marina: { set: [...air(0, 0.5, 600, 2600, 0.35), ...boom(0.12, 0.35), ...bell(0.12, 0.1)], climax: [...[0, 1, 2, 3, 4].flatMap((i) => boom(0.34 + i * 0.11, 0.55)), ...air(0.74, 0.7, 200, 1800, 0.6), ...air(1.34, 0.6, 4200, 600, 0.6), ...boom(1.78, 0.7), ...bell(1.8, 0.22)], start: [...air(0, 0.8, 400, 2800, 0.5), ...bell(0.4, 0.16)], rest: [...bell(0, 0.2), ...bell(0.2, 0.2)], view: air(0, 0.32, 700, 2600, 0.14), enter: [...air(0, 0.9, 500, 3000, 0.3), ...bell(0.1, 0.12)] },
  exploradores: { set: [['n', 0, 0.06, 3200, 900, 0.6], ...air(0.05, 0.25, 3000, 7000, 0.35), ...swish(0.18), ...swish(0.26), ...steel(0.26, 0.1)], climax: [['n', 0.08, 0.06, 3200, 900, 0.7], ...air(0.14, 0.5, 700, 4800, 0.5), ['n', 0.58, 0.06, 3200, 900, 0.7], ...air(0.64, 0.6, 800, 5200, 0.5), ...swish(1.2, 0.7), ...swish(1.32, 0.7), ...steel(1.4, 0.2), ...boom(1.72, 0.7), ...air(1.74, 1, 3200, 500, 0.4)], start: [['n', 0.12, 0.06, 3200, 900, 0.7], ...steel(0.3, 0.1), ...air(0.42, 0.9, 600, 5200, 0.6)], rest: [['n', 0, 0.06, 3200, 900, 0.6], ...air(0.05, 0.4, 2600, 6400, 0.3)], view: air(0, 0.3, 1800, 5200, 0.13), enter: [...boom(0, 0.4), ...air(0.3, 0.7, 3800, 700, 0.4)] },
  alquimista: { set: [['n', 0, 0.07, 1600, 700, 1], ...zap(0.1), ...zap(0.24, 0.1)], climax: [['sine', 0.05, 0.8, 220, 660, 0.12], ...zap(0.84, 0.24), ...boom(0.86, 0.8), ...zap(1.05), ...boom(1.1, 0.5), ...zap(1.26), ...boom(1.36, 0.4), ...bell(1.66, 0.26), ...bell(1.8, 0.16), ...air(1.66, 1, 5200, 1200, 0.25)], start: [['n', 0.38, 0.08, 1600, 700, 1.1], ...zap(0.4, 0.24), ...zap(0.6, 0.12), ...boom(0.4, 0.6)], rest: [...zap(0, 0.14), ...bell(0.1, 0.14)], view: zap(0, 0.035), enter: [['sine', 0, 0.42, 260, 780, 0.12], ...zap(0.44, 0.2), ...bell(0.46, 0.14)] },
};

let noise: AudioBuffer | null = null;
export function playSound(style: FxStyle, part: Part) {
  const c = getAudio();
  if (!c) return;
  try {
    if (!noise || noise.sampleRate !== c.sampleRate) {
      noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    // Un compresor evita que varios golpes juntos saturen el altavoz.
    const out = c.createDynamicsCompressor();
    const main = c.createGain();
    main.gain.value = 0.5;
    out.connect(main).connect(c.destination);
    let end = 0;
    for (const [kind, at, len, a, b, v, q] of SOUNDS[style][part]) {
      const t = c.currentTime + 0.02 + at;
      end = Math.max(end, at + len);
      const vol = c.createGain();
      vol.gain.setValueAtTime(0.0001, t);
      vol.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), t + Math.min(0.02, len * 0.3));
      vol.gain.exponentialRampToValueAtTime(0.0001, t + len);
      vol.connect(out);
      let src: AudioScheduledSourceNode;
      if (kind === 'n') {
        const s = c.createBufferSource();
        s.buffer = noise;
        s.loop = true;
        const f = c.createBiquadFilter();
        f.type = 'bandpass';
        f.Q.value = q ?? 0.8;
        f.frequency.setValueAtTime(a, t);
        f.frequency.exponentialRampToValueAtTime(b, t + len);
        s.connect(f).connect(vol);
        src = s;
      } else {
        const o = c.createOscillator();
        o.type = kind;
        o.frequency.setValueAtTime(a, t);
        o.frequency.exponentialRampToValueAtTime(b, t + len);
        o.connect(vol);
        src = o;
      }
      src.start(t);
      src.stop(t + len + 0.02);
    }
    window.setTimeout(() => main.disconnect(), (end + 0.3) * 1000);
  } catch {
    /* sin audio */
  }
}
