import { badge, cracks, crest, debris, drift, fill, glow, layer, leaf, ring, sparks, speedLines, title, vertical, vignette } from '../fx/draw';
import { hit, hold, inCubic, lerp, outBack, outCubic, outExpo, rng, seg, shake, smooth, type Draw, type Frame, type Scene } from '../fx/frame';

const CHAKRA: [string, string, string] = ['#ffffff', '#8fd8ff', '#1f6ae0'];
const CLOAK: [string, string, string] = ['#fff2b0', '#ff9a1c', '#d2450c'];
const LEAVES = ['#7cc46a', '#4e9a4a', '#b8dc7a'];
const TAU = Math.PI * 2;

/** Esfera de viento: cáscara, hilos que orbitan en todos los planos y núcleo blanco. */
function orb(f: Frame, x: number, y: number, r: number, spin: number, alpha = 1) {
  if (r < 1 || alpha <= 0.01) return;
  const { g, w, h } = f;
  layer(g, alpha, () => {
    glow(g, x, y, r * 2, '#2f86ee', 0.6);
    const l = g.createRadialGradient(x - r * 0.2, y - r * 0.25, 0, x, y, r);
    [[0, '#ffffff'], [0.2, '#c4ebff'], [0.5, '#3f9cf5'], [0.86, '#0f49b8'], [0.95, '#2f86ee'], [1, '#d4f4ff']].forEach(([k, c]) => l.addColorStop(k as number, c as string));
    g.fillStyle = l;
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.fill();
    f.air({ kind: 'swirl', colors: CHAKRA, x: x / w, y: y / h, size: (r * 1.25) / h, scale: 5, speed: 9, density: 0.4, alpha: 0.6, t: spin });
    g.globalCompositeOperation = 'lighter';
    const n = rng(4);
    for (let i = 0; i < 16; i++) {
      const [tilt, flat, a, o] = [n() * TAU, lerp(0.12, 0.9, n()), n() * TAU, lerp(0.6, 1.06, n())];
      g.save();
      g.translate(x, y);
      g.rotate(tilt + spin * 0.8);
      g.scale(1, flat);
      g.strokeStyle = i % 3 ? '#e8f8ff' : '#7cc8ff';
      g.lineWidth = r * lerp(0.012, 0.05, n());
      g.globalAlpha = alpha * 0.75;
      g.beginPath();
      g.arc(0, 0, r * o, a + spin * 7, a + spin * 7 + lerp(0.8, 2.4, n()));
      g.stroke();
      g.restore();
    }
    glow(g, x, y, r * 0.5, '#ffffff', 0.9);
  });
}
/** Espiral de trazo que engorda hacia afuera. */
function spiral(f: Frame, x: number, y: number, r: number, turns: number, turn: number, width: number, color: string, k = 1) {
  const { g } = f;
  g.fillStyle = color;
  g.beginPath();
  const N = 120;
  const end = Math.max(2, Math.ceil(N * k));
  const at = (i: number, d: number) => {
    const u = i / N;
    const a = u * turns * TAU + turn;
    const l = r * u + d * width * (0.25 + 0.75 * u) * Math.min(1, (end - i) / 14);
    return [x + Math.cos(a) * l, y + Math.sin(a) * l] as const;
  };
  for (let i = 0; i <= end; i++) g.lineTo(...at(i, -0.5));
  for (let i = end; i >= 0; i--) g.lineTo(...at(i, 0.5));
  g.fill();
}
/** Viento que se mete en la esfera: hojas afiladas en espiral. */
function wind(f: Frame, x: number, y: number, r: number, alpha: number, speed: number, color = '#e6f7ff') {
  layer(f.g, alpha, () => {
    const n = rng(12);
    for (let i = 0; i < 30 * f.q; i++) {
      const [a0, off, len] = [n() * TAU, n(), lerp(0.35, 1.1, n())];
      const u = 1 - ((off + f.t * speed) % 1);
      const at = (d: number) => {
        const l = r * (0.25 + (u + d * 0.22) * 1.1);
        const a = a0 + u * 3.4 + d * len;
        return [x + Math.cos(a) * l, y + Math.sin(a) * l] as const;
      };
      f.g.globalAlpha = alpha * Math.sin(u * Math.PI) * 0.8;
      f.g.fillStyle = color;
      f.g.beginPath();
      f.g.moveTo(...at(0));
      f.g.quadraticCurveTo(...at(0.5), ...at(1));
      const [mx, my] = at(0.45);
      f.g.quadraticCurveTo(mx + (x - mx) * 0.045, my + (y - my) * 0.045, ...at(0));
      f.g.fill();
    }
  });
}

const live: Draw = (f) => {
  const { g, w, h, s, t } = f;
  layer(g, 0.1, () => spiral(f, w * 0.82, h * 0.2, 150 * s, 3.4, t * 0.22, 21 * s, '#ff9a1c'));
  f.air({ kind: 'swirl', colors: ['#ffd98a', '#ff8a1c', '#7a2a08'], x: 0.82, y: 0.2, size: 0.26, scale: 2.8, speed: 0.4, density: 0.45, alpha: 0.24, blend: 'lighter' });
  f.air({ kind: 'fire', colors: ['#ffcf6a', '#e0660c', '#4a1c08'], density: 0.18, scale: 4, speed: 0.4, size: 0.14, alpha: 0.38 });
  drift(f, { n: 20, seed: 5, vx: 58, vy: 22, sway: 34, size: 2 * s, alpha: 0.75 }, leaf(LEAVES, 3.4));
};

const set: Draw = (f) => {
  const { g, w, h, s, t, x, y } = f;
  const boom = 0.32;
  const u = t - boom;
  wind(f, x, y, 170 * s, hold(t, 0, 0.1, boom, boom + 0.1), 2.6);
  orb(f, x, y, 44 * s * outBack(seg(t, 0, 0.24)) * (1 + 0.25 * seg(t, 0.2, boom)), t * 2.4, 1 - seg(u, 0, 0.08));
  if (u < 0) return;
  glow(g, x, y, 190 * s, '#8fd8ff', hit(u, 0, 0.32));
  f.air({ kind: 'swirl', colors: CLOAK, x: x / w, y: y / h, size: (outCubic(seg(u, 0, 0.42)) * 210 * s) / h, scale: 3.4, speed: 5, density: 0.7, alpha: 0.95 * (1 - seg(u, 0.1, 0.44)), blend: 'lighter' });
  ring(g, x, y, outCubic(seg(u, 0, 0.42)) * 240 * s, 7 * s, '#bfeaff', 1 - seg(u, 0.03, 0.42));
  sparks(f, { x, y, t: u, n: 44, seed: 5, colors: ['#ffffff', '#8fd8ff', '#ffb03a'], speed: 1100 * s, life: 0.45, size: 2.6 * s });
};

const climax: Draw = (f) => {
  const { g, w, h, s, t } = f;
  const [cx, boom] = [w / 2, 1.42];
  const cy = h * 0.42;
  const u = t - boom;
  f.fade(smooth(seg(t, 0, 0.14)) * (1 - smooth(seg(t, 2.6, 2.88))));
  g.save();
  shake(f, 3.5 * hold(t, 0.7, 1.1, 1.2, 1.4) + 20 * hit(t, boom, 0.6));
  fill(f, vertical(f, [[0, '#0a1a3c'], [0.5, '#2a62a8'], [0.78, '#8fbfe0'], [1, '#12305c']]));
  f.air({ kind: 'smoke', colors: ['#e8f4ff', '#5a90c8', '#0e2450'], density: 0.55, scale: 1.7, speed: 0.25, size: -1.1, x: 0.5, y: 0.45, alpha: 0.8 });
  if (u < 0) {
    // 1. El viento se junta  2. la esfera crece  3. se lanza hacia quien mira
    const grow = outCubic(seg(t, 0.12, 0.9));
    const throwK = inCubic(seg(t, 1.12, boom));
    const R = Math.min(w, h) * (0.06 + 0.24 * grow) * (1 - 0.35 * hold(t, 1.0, 1.12, 1.13, 1.2)) + throwK * Math.hypot(w, h) * 0.7;
    speedLines(f, cx, cy, '#e8f7ff', 0.4 * seg(t, 0.4, 1), 0.38, 70, 2);
    wind(f, cx, cy, Math.min(w, h) * 0.85, smooth(seg(t, 0.05, 0.3)), 1.7);
    f.air({ kind: 'swirl', colors: ['#e4f6ff', '#6ab4ee', '#1c56a8'], x: 0.5, y: cy / h, size: lerp(0.2, 0.48, grow), scale: 3, speed: 4, density: 0.42, alpha: 0.75 });
    // Cuatro aspas de viento alrededor
    layer(g, seg(t, 0.55, 0.8), () => {
      for (let i = 0; i < 4; i++) {
        g.save();
        g.translate(cx, cy);
        g.rotate((i / 4) * TAU + t * 16);
        g.fillStyle = 'rgb(236 249 255 / 0.9)';
        g.beginPath();
        g.moveTo(R * 0.7, -R * 0.32);
        g.quadraticCurveTo(R * 1.75, -R * 0.42, R * 2.35, R * 0.42);
        g.quadraticCurveTo(R * 1.5, R * 0.02, R * 0.75, R * 0.34);
        g.fill();
        g.restore();
      }
    });
    orb(f, cx, cy, R, t * 2.2);
    drift(f, { n: 46, seed: 5, vx: 300, vy: -160, size: 2.6 * s }, leaf(LEAVES, 3.4));
  } else {
    // 4. Impacto: cráter, onda y el manto naranja que gira
    fill(f, vertical(f, [[0, '#3a1206'], [0.45, '#e0660c'], [0.7, '#ffb03a'], [1, '#5a1c08']]), smooth(seg(u, 0, 0.12)));
    f.air({ kind: 'rays', colors: ['#fff8d8', '#ffb83a', '#d2450c'], x: 0.5, y: cy / h, size: 1.1, scale: 6, speed: 0.6, density: 0.55, alpha: 0.6, blend: 'lighter' });
    f.air({ kind: 'swirl', colors: CLOAK, x: 0.5, y: cy / h, size: 0.62 * outExpo(seg(u, 0, 0.5)), scale: 3, speed: 2.6, density: 0.85, alpha: 0.9 });
    const z = Math.min(w * 0.5, h * 0.32) * outBack(seg(u, 0.03, 0.36));
    const turn = -u * 2.6 + 1;
    spiral(f, cx, cy, z, 3.1, turn, z * 0.23, '#2a0d04');
    spiral(f, cx, cy, z, 3.1, turn, z * 0.15, '#fff6d8');
    f.air({ kind: 'fire', colors: CLOAK, density: 0.5, scale: 3.4, speed: 1.5, size: 0.32, alpha: smooth(seg(u, 0.1, 0.4)) });
    cracks(g, cx, h * 0.98, w * 0.9, 9, outExpo(seg(u, 0, 0.2)), '#2a0d04', '#ffd98a', 9 * s, 13);
    debris(f, { x: cx, y: h * 0.62, t: u, n: 44, seed: 31, colors: ['#8a5a34', '#6a4024', '#b07a48'], edge: '#2a1208', speed: 1500 * s, life: 1, gravity: 1000 * s, size: 22 * s, drag: 1.4 });
    ring(g, cx, cy, outExpo(seg(u, 0, 0.5)) * Math.hypot(w, h) * 0.6, 18 * s, '#c8eeff', 1 - seg(u, 0.05, 0.5));
    speedLines(f, cx, cy, '#fffbe8', 0.75 * hit(u, 0, 0.45), 0.3, 90, 3);
    sparks(f, { x: cx, y: cy, t: u, n: 90, seed: 8, colors: ['#ffffff', '#ffe27a', '#8fd8ff'], speed: 1700 * s, life: 0.8, size: 3.2 * s });
    drift(f, { n: 50, seed: 5, vx: 160, vy: -200, sway: 40, size: 2.6 * s }, leaf([...LEAVES, '#ffd05a'], 3.4));
  }
  vignette(f, u < 0 ? '#040c24' : '#2a0a02', 0.7, 0.45);
  fill(f, '#f4fcff', 0.9 * hit(t, boom, 0.26));
  g.restore();
  title(f, f.word, { y: h * 0.78, t: u - 0.24, size: 96, fill: ['#ffffff', '#ffe48a', '#ff8a12'], stroke: '#1a0a2a', glow: '#ffb03a', tilt: -0.07 });
};

const start: Draw = (f) => {
  const { g, w, h, s, t, d } = f;
  const pop = 0.36;
  f.fade(smooth(seg(t, 0, 0.1)) * (1 - smooth(seg(t, d - 0.32, d))));
  g.save();
  shake(f, 9 * hit(t, pop, 0.4));
  fill(f, vertical(f, [[0, '#ff9a1c'], [0.55, '#ffc24a'], [1, '#d2450c']]));
  // Rayos planos de sol que giran, como portada
  g.save();
  g.translate(w / 2, h * 0.42);
  g.rotate(t * 0.35);
  g.fillStyle = 'rgb(255 240 190 / 0.34)';
  for (let i = 0; i < 14; i++) {
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(Math.cos((i / 14) * TAU) * h * 1.4, Math.sin((i / 14) * TAU) * h * 1.4);
    g.lineTo(Math.cos(((i + 0.5) / 14) * TAU) * h * 1.4, Math.sin(((i + 0.5) / 14) * TAU) * h * 1.4);
    g.fill();
  }
  g.restore();
  const z = Math.min(w * 0.44, h * 0.3);
  layer(g, 0.9 * (1 - seg(t, pop - 0.04, pop + 0.08)), () => spiral(f, w / 2, h * 0.4, z * 1.5, 3.4, t * 3, z * 0.2, '#e0560c', outCubic(seg(t, 0.02, 0.5))));
  // Nube de humo del jutsu y el emblema que sale de ella
  const e = outBack(seg(t, pop, pop + 0.26));
  f.air({ kind: 'smoke', colors: ['#ffffff', '#e8e4e0', '#a89a90'], density: 0.92, scale: 3, speed: 0.5, size: -lerp(0.12, 0.42, outCubic(seg(t, pop - 0.1, 0.9))), x: 0.5, y: 0.42, alpha: hold(t, pop - 0.12, pop - 0.02, pop + 0.12, 1.05) });
  crest(f, w / 2, h * 0.4, z * 1.9 * e, e > 0 ? 1 : 0, '#fff6d8');
  speedLines(f, w / 2, h * 0.42, '#fffbe8', 0.8 * hit(t, pop, 0.4), 0.3, 80, 3);
  drift(f, { n: 46, seed: 5, vx: 260, vy: -90, sway: 30, size: 2.6 * s }, leaf(LEAVES, 3.4));
  vignette(f, '#7a2204', 0.6, 0.5);
  g.restore();
  title(f, f.word, { y: h * 0.73, t: t - pop - 0.08, size: 90, fill: ['#ffffff', '#ffe48a', '#ff8a12'], stroke: '#1a0a2a', glow: '#fff0b0', tilt: -0.05 });
};

const rest: Draw = (f) => {
  const { t, d } = f;
  const a = hold(t, 0, 0.1, 0.45, d);
  vignette(f, '#ff8a1c', 0.7 * a, 0.5);
  f.air({ kind: 'fire', colors: CLOAK, density: 0.32, scale: 4.6, speed: 1.3, size: 0.17, alpha: a });
  badge(f, a, '#1a0a2a', '#ff9a1c', (x, y, r) => spiral(f, x, y, r * 0.78, 2.6, t * 8, r * 0.2, '#ffd98a'));
};
const view: Draw = (f) => {
  const a = Math.sin(f.k * Math.PI);
  wind(f, lerp(-0.1, 1.1, f.k) * f.w, f.h * 0.5, f.w * 0.7, 0.75 * a, 3, '#ffe0a0');
  drift(f, { n: 34, seed: 8, vx: 1000, vy: -120, size: 2.6 * f.s, alpha: a }, leaf(LEAVES, 3.4));
};
const enter: Draw = (f) => {
  const { g, w, h, s, t, d } = f;
  const boom = 0.42;
  const u = t - boom;
  layer(g, 1 - smooth(seg(u, 0, 0.3)), () => {
    fill(f, vertical(f, [[0, '#0a1a3c'], [0.5, '#2a62a8'], [1, '#12305c']]));
    wind(f, w / 2, h / 2, Math.min(w, h) * 0.8, 1, 2.4);
    orb(f, w / 2, h / 2, Math.min(w, h) * (0.08 + 0.18 * outBack(seg(t, 0, 0.3))) + inCubic(seg(t, 0.3, boom)) * h, t * 2.4);
  });
  f.air({ kind: 'swirl', colors: CLOAK, x: 0.5, y: 0.5, size: 0.7 * outExpo(seg(u, 0, 0.4)), scale: 3, speed: 3, density: 0.75, alpha: 1 - smooth(seg(u, 0.15, d - boom)) });
  ring(g, w / 2, h / 2, outExpo(seg(u, 0, 0.45)) * Math.hypot(w, h) * 0.6, 16 * s, '#c8eeff', u < 0 ? 0 : 1 - seg(u, 0.05, 0.45));
  sparks(f, { x: w / 2, y: h / 2, t: u, n: 80, seed: 8, colors: ['#ffffff', '#ffe27a', '#8fd8ff'], speed: 1700 * s, life: 0.55, size: 3 * s });
};

export const scene: Scene = { live, veil: 0.42, set, climax, start, rest, view, enter };
