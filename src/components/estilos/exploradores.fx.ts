import { cached, drift, emblem, feather, fill, glow, layer, leaf, ring, slash, sparks, speedLines, tinted, title, vertical, vignette } from '../fx/draw';
import { hit, hold, lerp, outBack, outCubic, outExpo, rng, seg, shake, smooth, type Draw, type Frame, type Scene } from '../fx/frame';

const GAS: [string, string, string] = ['#ffffff', '#c4d8d4', '#6a8a86'];
const LEAVES = ['#7fa86a', '#4e7a54', '#b8c47a', '#c98a4a'];
type G = CanvasRenderingContext2D;

const bark = () =>
  cached('corteza', 220, 1100, (g, w, h) => {
    const l = g.createLinearGradient(0, 0, w, 0);
    [[0, '#1a1712'], [0.25, '#5a4a38'], [0.5, '#8a7356'], [0.7, '#4c3e30'], [1, '#120f0c']].forEach(([k, c]) => l.addColorStop(k as number, c as string));
    g.fillStyle = l;
    g.beginPath();
    g.moveTo(22, 0);
    g.lineTo(w - 22, 0);
    g.bezierCurveTo(w - 20, h * 0.6, w - 14, h * 0.86, w, h);
    g.lineTo(0, h);
    g.bezierCurveTo(14, h * 0.86, 20, h * 0.6, 22, 0);
    g.fill();
    g.globalCompositeOperation = 'source-atop';
    const r = rng(6);
    for (let i = 0; i < 240; i++) {
      const x = r() * w;
      g.strokeStyle = r() > 0.55 ? `rgb(230 205 160 / ${r() * 0.22})` : `rgb(0 0 0 / ${r() * 0.55})`;
      g.lineWidth = 1 + r() * 4;
      const y = r() * h;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + (r() - 0.5) * 16, y + 50, x + (r() - 0.5) * 12, y + 70 + r() * 120);
      g.stroke();
    }
  });
/** Bosque de árboles gigantes visto en vuelo: `z` es lo avanzado y `roll` la inclinación al girar. */
function forest(f: Frame, z: number, roll: number, sway: number, fog = '#a9c8b4') {
  const { g, w, h, s } = f;
  const cy = h * 0.46;
  fill(f, vertical(f, [[0, '#dfeed8'], [0.42, '#a9c8b4'], [0.62, '#6f9a86'], [1, '#1f3a34']]));
  g.save();
  g.translate(w / 2, cy);
  g.rotate(roll);
  const r = rng(17);
  const trees = Array.from({ length: 24 }, (_, i) => ({ x: (i % 2 ? 1 : -1) * lerp(150, 1000, r() ** 1.2), z: (((i / 24) * 12 + r() * 0.3 - z) % 12 + 12) % 12 + 0.32, w: lerp(100, 190, r()) }));
  trees.sort((a, b) => b.z - a.z);
  const img = bark();
  for (const o of trees) {
    const k = (1.5 / o.z) * s;
    const x = (o.x + sway * 60) * k;
    const bw = o.w * k;
    if (Math.abs(x) - bw > Math.hypot(w, h)) continue;
    const [top, tall] = [-h * 1.1 - 60 * k, h * 2.3 + 60 * k];
    const near = Math.min(1, (o.z - 0.32) / 0.35);
    layer(g, near, () => {
      g.drawImage(img, x - bw / 2, top, bw, tall);
      const mist = Math.min(0.94, (o.z / 9) ** 0.7);
      layer(g, mist, () => g.drawImage(tinted('corteza', img as unknown as HTMLImageElement, fog), x - bw / 2, top, bw, tall));
    });
  }
  g.restore();
}
/** Alas propias, hechas con plumas en abanico: una clara y otra oscura. */
function wings(f: Frame, x: number, y: number, size: number, open: number, alpha: number) {
  layer(f.g, alpha, () => {
    for (const side of [-1, 1]) {
      const [a, b, edge] = side < 0 ? ['#f7f6f0', '#cfd8dc', '#26323c'] : ['#3d6a94', '#2a4a70', '#0d1a28'];
      f.g.save();
      f.g.translate(x + side * size * 0.03, y);
      f.g.scale(side, 1);
      for (const [n, len, wide, from, to, off] of [[9, 1, 0.105, -1.12, 0.5, 0.2], [8, 0.74, 0.1, -1.05, 0.55, 0.14], [6, 0.46, 0.1, -0.95, 0.5, 0.08]]) {
        for (let i = n - 1; i >= 0; i--) {
          const u = i / (n - 1);
          const ang = lerp(0.95, lerp(from, to, u), open);
          const l = size * len * lerp(0.95, 0.62, u) * lerp(0.6, 1, open);
          f.g.save();
          f.g.translate(size * off * (1 - u) * open, u * size * 0.16);
          f.g.rotate(ang);
          f.g.fillStyle = i % 2 ? a : b;
          f.g.strokeStyle = edge;
          f.g.lineWidth = size * 0.008;
          f.g.beginPath();
          f.g.moveTo(0, -size * wide * 0.3);
          f.g.bezierCurveTo(l * 0.4, -size * wide * 0.75, l * 0.85, -size * wide * 0.55, l, size * wide * 0.12);
          f.g.bezierCurveTo(l * 0.8, size * wide * 0.6, l * 0.3, size * wide * 0.55, 0, size * wide * 0.3);
          f.g.closePath();
          f.g.fill();
          f.g.stroke();
          f.g.beginPath();
          f.g.moveTo(l * 0.1, 0);
          f.g.lineTo(l * 0.92, size * wide * 0.06);
          f.g.stroke();
          f.g.restore();
        }
      }
      f.g.restore();
    }
  });
}
/** Cable con gancho que se dispara y se clava. */
function cable(f: Frame, x0: number, y0: number, x1: number, y1: number, k: number, sag: number, alpha: number) {
  if (k <= 0) return;
  const { g, s } = f;
  const [x, y] = [lerp(x0, x1, k), lerp(y0, y1, k)];
  layer(g, alpha, () => {
    for (const [c, l] of [['#0c1412', 4.4], ['#e4eee8', 1.6]] as const) {
      g.strokeStyle = c;
      g.lineWidth = l * s;
      g.beginPath();
      g.moveTo(x0, y0);
      g.quadraticCurveTo((x0 + x) / 2, (y0 + y) / 2 + sag * s, x, y);
      g.stroke();
    }
    g.translate(x, y);
    g.rotate(Math.atan2(y1 - y0, x1 - x0));
    g.fillStyle = '#e4eee8';
    g.strokeStyle = '#0c1412';
    g.lineWidth = 1.2 * s;
    g.beginPath();
    g.moveTo(16 * s, 0);
    g.lineTo(-7 * s, -8 * s);
    g.lineTo(-2 * s, 0);
    g.lineTo(-7 * s, 8 * s);
    g.closePath();
    g.fill();
    g.stroke();
  });
}
const plume = feather('#f7f6f0', '#7a8a92');
const dark = feather('#33587c', '#0d1a28');
const mixed = (g: G, i: number, turn: number) => (i % 3 ? plume : dark)(g, i, turn);
/** Explosión de plumas. */
function molt(f: Frame, x: number, y: number, t: number, n: number, seed: number, speed: number) {
  if (t < 0) return;
  const r = rng(seed);
  for (let i = 0; i < n * f.q; i++) {
    const [a, v, z] = [r() * 7, speed * f.s * lerp(0.2, 1, r()), lerp(1, 2.6, r()) * f.s];
    const d = (1 - Math.exp(-2.4 * t)) / 2.4;
    f.g.save();
    f.g.translate(x + Math.cos(a) * v * d + Math.sin(t * 3 + i) * 12, y + Math.sin(a) * v * d + 60 * t * t * f.s);
    f.g.scale(z, z);
    mixed(f.g, i, t * 4 + i);
    f.g.restore();
  }
}

const live: Draw = (f) => {
  const { s } = f;
  f.air({ kind: 'rays', colors: ['#e8f4d0', '#8fbf9a', '#1f3a34'], x: 0.85, y: -0.05, size: 1.25, scale: 5, speed: 0.12, density: 0.55, alpha: 0.26, blend: 'lighter' });
  f.air({ kind: 'smoke', colors: ['#c8dccf', '#4a7468', '#0f211f'], density: 0.4, scale: 1.7, speed: 0.06, size: 1, alpha: 0.34 });
  drift(f, { n: 18, seed: 5, vx: 42, vy: 26, sway: 34, size: 2.1 * s, alpha: 0.7 }, leaf(LEAVES, 3.4));
  drift(f, { n: 5, seed: 8, vx: 22, vy: 18, sway: 40, size: 1.5 * s, alpha: 0.55 }, mixed);
};

const set: Draw = (f) => {
  const { g, w, h, s, t, x, y, d } = f;
  const off = 1 - smooth(seg(t, 0.34, 0.6));
  cable(f, w * 0.1, h + 20, x - 26 * s, y - 60 * s, outCubic(seg(t, 0, 0.13)), 30 * (1 - seg(t, 0.1, 0.2)), off);
  cable(f, w * 0.52, h + 20, x + 16 * s, y + 46 * s, outCubic(seg(t, 0.03, 0.16)), 30 * (1 - seg(t, 0.12, 0.22)), off);
  for (const [a, at] of [[-0.75, 0.17], [0.75, 0.25]]) {
    const [dx, dy] = [Math.cos(a) * 230 * s, Math.sin(a) * 230 * s];
    slash(g, { x0: x - dx, y0: y - dy, x1: x + dx, y1: y + dy, bend: 16 * s, width: 10 * s, color: '#9fd8e8', k: seg(t, at, at + 0.42) });
  }
  sparks(f, { x, y, t: t - 0.2, n: 34, seed: 4, colors: ['#ffffff', '#ffd98a'], speed: 820 * s, life: 0.42, size: 2 * s });
  f.air({ kind: 'smoke', colors: GAS, density: 0.62, scale: 4, speed: 0.6, size: -0.09, x: lerp(0.3, x / w, seg(t, 0.05, 0.3)), y: lerp(1, y / h, seg(t, 0.05, 0.3)), alpha: 0.75 * hold(t, 0.04, 0.14, 0.3, d) });
  molt(f, x, y, t - 0.2, 7, 3, 420);
};

const climax: Draw = (f) => {
  const { g, w, h, s, t } = f;
  const [cx, cy, spin, open] = [w / 2, h * 0.42, 1.2, 1.72];
  f.fade(smooth(seg(t, 0, 0.14)) * (1 - smooth(seg(t, 2.6, 2.88))));
  g.save();
  shake(f, 3 * hold(t, 0.3, 0.5, 1.1, 1.3) + 12 * hit(t, open, 0.45));
  // 1. Vuelo entre los árboles: dos tirones de cable
  const z = 5.2 * smooth(seg(t, 0.12, 0.72)) + 6.6 * smooth(seg(t, 0.6, 1.5)) + t * 0.5;
  const roll = 0.34 * Math.sin(seg(t, 0.1, 0.75) * Math.PI) - 0.42 * Math.sin(seg(t, 0.6, 1.3) * Math.PI);
  forest(f, z, roll, -roll * 2.4);
  f.air({ kind: 'rays', colors: ['#fffbe0', '#cfe8c0', '#6f9a86'], x: 0.62, y: -0.12, size: 1.25, scale: 6, speed: 0.3, density: 0.5, alpha: 0.5, blend: 'lighter' });
  const fast = hold(t, 0.16, 0.3, 1.2, 1.5);
  speedLines(f, cx, cy, '#f4fff4', 0.42 * fast, 0.36, 60, 2);
  for (const [at, side] of [[0.08, -1], [0.58, 1]]) {
    const a = 1 - smooth(seg(t, at + 0.36, at + 0.5));
    for (const j of [0, 1]) cable(f, cx + side * (20 + j * 26) * s, h + 20, cx + side * w * (0.4 - j * 0.1), cy - (150 - j * 70) * s, outCubic(seg(t, at + j * 0.04, at + 0.14 + j * 0.04)), 46 * (1 - seg(t, at + 0.1, at + 0.2)), a);
    glow(g, cx + side * w * 0.4, cy - 150 * s, 60 * s, '#fff4cc', hit(t, at + 0.14, 0.2));
  }
  f.air({ kind: 'smoke', colors: GAS, density: 0.5, scale: 3, speed: 1.4, size: 0.5, alpha: 0.7 * fast });
  // 2. Corte giratorio: arcos que se persiguen
  const u = t - spin;
  if (u > 0 && t < open + 0.3) {
    for (let i = 0; i < 7; i++) {
      const [a, R] = [i * 0.95 + u * 9, Math.min(w * 0.46, h * 0.3) * (0.62 + (i % 3) * 0.2)];
      const [x0, y0, x1, y1] = [cx + Math.cos(a) * R, cy + Math.sin(a) * R * 0.72, cx + Math.cos(a + 2.5) * R, cy + Math.sin(a + 2.5) * R * 0.72];
      slash(g, { x0, y0, x1, y1, bend: -R * 0.56, width: 13 * s, color: '#8fd4ea', k: seg(u, i * 0.045, i * 0.045 + 0.38) });
    }
    sparks(f, { x: cx, y: cy, t: u - 0.06, n: 70, seed: 6, colors: ['#ffffff', '#ffe2a0', '#9fe0f0'], speed: 1100 * s, life: 0.6, size: 2.6 * s });
  }
  // 3. Luz y alas
  const v = t - open;
  if (v > -0.08) {
    fill(f, vertical(f, [[0, '#0f2630'], [0.42, '#3f7f86'], [0.62, '#8fbfae'], [1, '#10242a']]), smooth(seg(v, -0.08, 0.04)));
    f.air({ kind: 'rays', colors: ['#ffffff', '#cfeee0', '#3f7f86'], x: 0.5, y: cy / h, size: 1, scale: 6, speed: 0.3, density: 0.7, alpha: 0.75 * smooth(seg(v, 0, 0.15)), blend: 'lighter' });
    f.air({ kind: 'smoke', colors: ['#e8f6f0', '#5f9a96', '#10242a'], density: 0.4, scale: 1.8, speed: 0.15, size: 0.8, alpha: 0.7 });
    glow(g, cx, cy, Math.min(w, h) * 0.6, '#e8fff4', 0.55);
    ring(g, cx, cy, outExpo(seg(v, 0, 0.5)) * Math.hypot(w, h) * 0.55, 12 * s, '#e8fff4', 1 - seg(v, 0.05, 0.5));
    const flap = outBack(seg(v, 0, 0.34)) - 0.05 * Math.sin(Math.max(0, v - 0.34) * 5);
    wings(f, cx, cy + 30 * s, Math.min(w * 0.6, h * 0.46), flap, smooth(seg(v, -0.02, 0.06)));
    molt(f, cx, cy, v, 60, 12, 1100);
  }
  drift(f, { n: 44, seed: 5, vx: 120, vy: 60, sway: 20, size: 2.6 * s }, leaf(LEAVES, 3.4));
  vignette(f, '#06100f', 0.7, 0.45);
  fill(f, '#f4fff8', 0.75 * hit(t, open, 0.2));
  g.restore();
  title(f, f.word, { y: h * 0.75, t: v - 0.2, size: 96, fill: ['#ffffff', '#e4f2e8', '#7fb8b0'], stroke: '#0a1a1c', glow: '#8fd4c4', tilt: -0.05 });
};

const start: Draw = (f) => {
  const { g, w, h, s, t, d } = f;
  f.fade(smooth(seg(t, 0, 0.12)) * (1 - smooth(seg(t, d - 0.32, d))));
  g.save();
  const go = 0.42;
  shake(f, 5 * hit(t, go, 0.4));
  // Los ganchos se clavan y el tirón arranca el vuelo
  forest(f, 0.4 + t * 0.4 + 7 * smooth(seg(t, go, 1.35)), -0.2 * Math.sin(seg(t, go, 1.3) * Math.PI), 0.4 * seg(t, go, 1.2));
  f.air({ kind: 'rays', colors: ['#fffbe0', '#cfe8c0', '#6f9a86'], x: 0.4, y: -0.12, size: 1.25, scale: 6, speed: 0.3, density: 0.5, alpha: 0.5, blend: 'lighter' });
  for (const side of [-1, 1]) {
    cable(f, w / 2 + side * 30 * s, h + 20, w / 2 + side * w * 0.36, h * 0.2, outCubic(seg(t, 0.12, 0.3)), 60 * (1 - seg(t, 0.28, go)), 1 - seg(t, 0.8, 0.95));
    glow(g, w / 2 + side * w * 0.36, h * 0.2, 70 * s, '#fff4cc', hit(t, 0.3, 0.25));
  }
  speedLines(f, w / 2, h * 0.44, '#f4fff4', 0.55 * hold(t, go, go + 0.1, 0.9, 1.3), 0.32, 70, 2);
  f.air({ kind: 'smoke', colors: GAS, density: 0.7, scale: 2.6, speed: 1.6, size: 0.7, alpha: 0.9 * hold(t, go - 0.06, go + 0.08, 0.8, 1.3) });
  drift(f, { n: 44, seed: 5, vx: 160, vy: 60, size: 2.6 * s }, leaf(LEAVES, 3.4));
  vignette(f, '#06100f', 0.7, 0.45);
  g.restore();
  title(f, f.word, { y: h * 0.56, t: t - go - 0.06, size: 92, fill: ['#ffffff', '#e4f2e8', '#7fb8b0'], stroke: '#0a1a1c', glow: '#8fd4c4' });
};

const rest: Draw = (f) => {
  const { w, h, s, t, d } = f;
  const a = hold(t, 0, 0.1, 0.45, d);
  vignette(f, '#9fd8c8', 0.6 * a, 0.52);
  for (const side of [0, 1]) cable(f, side ? w + 10 : -10, h * 0.7, side ? w * 0.74 : w * 0.26, 26 * s, outCubic(seg(t, 0, 0.14)), 40 * (1 - seg(t, 0.12, 0.24)), a);
  f.air({ kind: 'smoke', colors: GAS, density: 0.5, scale: 3.4, speed: 1, size: 0.2, alpha: 0.7 * a });
  molt(f, w / 2, 20 * s, t - 0.12, 12, 5, 620);
};
const view: Draw = (f) => {
  const a = Math.sin(f.k * Math.PI);
  drift(f, { n: 30, seed: 8, vx: 1100, vy: -160, size: 2.6 * f.s, alpha: a }, leaf(LEAVES, 3.4));
  f.air({ kind: 'smoke', colors: GAS, density: 0.6, scale: 3, speed: 1.6, size: -0.34, x: lerp(-0.2, 1.2, f.k), y: 0.6, alpha: 0.5 * a });
};
const enter: Draw = (f) => {
  const { g, w, h, t, d } = f;
  const out = 1 - smooth(seg(t, 0.5, 0.85));
  layer(g, out, () => {
    fill(f, vertical(f, [[0, '#0f2630'], [0.5, '#3f7f86'], [1, '#10242a']]));
    glow(g, w / 2, h * 0.46, Math.min(w, h) * 0.6, '#e8fff4', 0.6);
    emblem(f, w / 2, h * 0.46, Math.min(w, h) * 0.72 * lerp(1.3, 1, outExpo(seg(t, 0, 0.25))), smooth(seg(t, 0, 0.1)));
  });
  f.air({ kind: 'smoke', colors: GAS, density: 0.7, scale: 2.4, speed: 0.9, size: 1.5, alpha: 0.8 * hold(t, 0.25, 0.5, 0.55, d) });
  molt(f, w / 2, h * 0.46, t - 0.4, 60, 12, 1500);
};

export const scene: Scene = { live, veil: 0.58, set, climax, start, rest, view, enter, weight: 800 };
