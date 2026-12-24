import { badge, crest, drift, ember, feather, fill, glow, layer, ring, sparks, speedLines, title, vertical, vignette } from '../fx/draw';
import { clamp, hit, hold, inCubic, lerp, outBack, outCubic, outExpo, rng, seg, shake, smooth, type Draw, type Frame, type Scene } from '../fx/frame';

const FIRE: [string, string, string] = ['#fff0b8', '#ff6a1c', '#a3100c'];
/** Fuego negro: el cuerpo oscuro con canto rojo. */
const BLACK: [string, string, string] = ['#050308', '#180a14', '#d0182a'];
const TAU = Math.PI * 2;
type G = CanvasRenderingContext2D;

const tomoe = (g: G, r: number) => {
  g.beginPath();
  g.arc(0, 0, r, 0, TAU);
  g.fill();
  g.beginPath();
  g.moveTo(r * 0.98, -r * 0.2);
  g.bezierCurveTo(r * 1.35, r * 1.2, r * 0.3, r * 2.3, -r * 1.15, r * 2.35);
  g.bezierCurveTo(-r * 0.1, r * 1.8, r * 0.05, r * 1.1, -r * 0.5, r * 0.8);
  g.fill();
};
/** Iris rojo con tres aspas. `merge` las funde en un molinillo propio. */
function iris(g: G, r: number, spin: number, merge: number) {
  const base = g.createRadialGradient(0, 0, r * 0.1, 0, 0, r);
  base.addColorStop(0, '#ff5a3c');
  base.addColorStop(0.55, '#d0141c');
  base.addColorStop(0.9, '#6a060c');
  base.addColorStop(1, '#0a0205');
  g.fillStyle = base;
  g.beginPath();
  g.arc(0, 0, r, 0, TAU);
  g.fill();
  const n = rng(3);
  for (let i = 0; i < 90; i++) {
    const a = (i / 90) * TAU;
    g.strokeStyle = n() > 0.5 ? 'rgb(255 170 120 / 0.2)' : 'rgb(50 0 6 / 0.32)';
    g.lineWidth = r * 0.012;
    g.beginPath();
    g.moveTo(Math.cos(a) * r * (0.26 + n() * 0.12), Math.sin(a) * r * 0.32);
    g.lineTo(Math.cos(a) * r * 0.93, Math.sin(a) * r * 0.93);
    g.stroke();
  }
  g.lineWidth = r * 0.075;
  g.strokeStyle = '#080206';
  g.beginPath();
  g.arc(0, 0, r * 0.965, 0, TAU);
  g.stroke();
  g.save();
  g.rotate(spin);
  g.fillStyle = '#080206';
  layer(g, 1 - merge, () => {
    g.lineWidth = r * 0.022;
    g.beginPath();
    g.arc(0, 0, r * 0.58, 0, TAU);
    g.stroke();
    for (let i = 0; i < 3; i++) {
      g.save();
      g.rotate((i / 3) * TAU);
      g.translate(0, -r * 0.58);
      tomoe(g, r * 0.125);
      g.restore();
    }
  });
  if (merge > 0) {
    // Seis hojas curvas que salen de la pupila
    for (let i = 0; i < 6; i++) {
      g.save();
      g.rotate((i / 6) * TAU);
      g.scale(merge, merge);
      g.beginPath();
      g.moveTo(0, -r * 0.1);
      g.bezierCurveTo(r * 0.34, -r * 0.22, r * 0.42, -r * 0.66, r * 0.06, -r * 0.94);
      g.bezierCurveTo(r * 0.2, -r * 0.62, r * 0.05, -r * 0.42, -r * 0.16, -r * 0.2);
      g.fill();
      g.restore();
    }
  }
  g.beginPath();
  g.arc(0, 0, r * lerp(0.19, 0.24, merge), 0, TAU);
  g.fill();
  g.restore();
  // Brillo húmedo
  layer(g, 0.55, () => {
    g.fillStyle = '#fff';
    g.beginPath();
    g.ellipse(-r * 0.36, -r * 0.42, r * 0.15, r * 0.09, -0.7, 0, TAU);
    g.fill();
  });
}
/** Ojo completo entre párpados. */
function eye(f: Frame, cx: number, cy: number, W: number, open: number, spin: number, merge: number) {
  const { g } = f;
  const H = W * 0.27 * open;
  const lid = () => {
    g.beginPath();
    g.moveTo(cx - W * 0.56, cy + W * 0.05);
    g.bezierCurveTo(cx - W * 0.3, cy - H * 1.5, cx + W * 0.2, cy - H * 1.55, cx + W * 0.56, cy - W * 0.06);
    g.bezierCurveTo(cx + W * 0.28, cy + H * 1.05, cx - W * 0.22, cy + H * 1.15, cx - W * 0.56, cy + W * 0.05);
  };
  g.save();
  lid();
  g.clip();
  g.fillStyle = vertical(f, [[0, '#7a5a5e'], [0.4, '#f4e6e2'], [1, '#c9a8a4']], cy - H * 1.2, cy + H);
  g.fillRect(cx - W, cy - W, W * 2, W * 2);
  g.translate(cx, cy - W * 0.012);
  iris(g, W * 0.225, spin, merge);
  g.restore();
  g.save();
  lid();
  g.lineWidth = W * 0.022;
  g.strokeStyle = '#050206';
  g.stroke();
  // Pestaña y pliegue: trazo de pincel
  g.fillStyle = '#050206';
  g.beginPath();
  g.moveTo(cx - W * 0.58, cy + W * 0.06);
  g.bezierCurveTo(cx - W * 0.3, cy - H * 1.56 - W * 0.02, cx + W * 0.2, cy - H * 1.62 - W * 0.04, cx + W * 0.68, cy - W * 0.13);
  g.bezierCurveTo(cx + W * 0.3, cy - H * 1.5, cx - W * 0.3, cy - H * 1.4, cx - W * 0.58, cy + W * 0.06);
  g.fill();
  g.lineWidth = W * 0.012;
  g.beginPath();
  g.moveTo(cx - W * 0.46, cy - H * 1.02 - W * 0.05);
  g.bezierCurveTo(cx - W * 0.2, cy - H * 1.85 - W * 0.05, cx + W * 0.24, cy - H * 1.85 - W * 0.06, cx + W * 0.56, cy - W * 0.2);
  g.stroke();
  g.restore();
}
/** Cuervo en vuelo, de tinta. */
const crow = (g: G, _i: number, turn: number) => {
  const flap = Math.sin(turn * 6);
  g.fillStyle = '#050308';
  g.beginPath();
  g.ellipse(0, 0, 7, 2.6, 0.1, 0, TAU);
  g.fill();
  g.beginPath();
  g.moveTo(6, -1.6);
  g.lineTo(12, -0.4);
  g.lineTo(6, 1);
  g.moveTo(-6, 0);
  g.lineTo(-13, -2);
  g.lineTo(-12, 2.4);
  g.fill();
  for (const d of [1, 0.72]) {
    g.beginPath();
    g.moveTo(4, -1);
    g.quadraticCurveTo(1, -10 * flap * d, -7, -17 * flap * d);
    g.lineTo(-6, -11 * flap * d);
    g.lineTo(-10, -11 * flap * d);
    g.lineTo(-7, -6 * flap * d);
    g.lineTo(-5, 0);
    g.fill();
  }
};
/** Parvada que sale del centro. */
function flock(f: Frame, x: number, y: number, t: number, n: number, seed: number) {
  if (t < 0) return;
  const r = rng(seed);
  for (let i = 0; i < n * f.q; i++) {
    const [a, v, z] = [r() * TAU, lerp(260, 900, r()) * f.s, lerp(1.1, 3, r()) * f.s];
    const d = v * t * (0.6 + t);
    f.g.save();
    f.g.translate(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.85);
    if (Math.cos(a) < 0) f.g.scale(-1, 1);
    f.g.scale(z * (1 + t), z * (1 + t));
    f.g.rotate(Math.sin(a) * 0.5);
    crow(f.g, i, t * 5 + i);
    f.g.restore();
  }
}

const live: Draw = (f) => {
  const { g, w, h, s, t } = f;
  glow(g, w * 0.8, h * 0.2, 190 * s, '#c0141c', 0.3 + 0.05 * Math.sin(t));
  layer(g, 0.2, () => {
    g.fillStyle = '#e0302c';
    g.beginPath();
    g.arc(w * 0.8, h * 0.2, 76 * s, 0, TAU);
    g.fill();
  });
  f.air({ kind: 'smoke', colors: ['#3a4a86', '#1a1f3e', '#0b0e1a'], density: 0.5, scale: 1.8, speed: 0.07, size: 1.4, alpha: 0.5 });
  f.air({ kind: 'fire', colors: ['#ff8a4a', '#b3161c', '#300510'], density: 0.2, scale: 4.5, speed: 0.5, size: 0.15, alpha: 0.42 });
  drift(f, { n: 9, seed: 4, vx: -26, vy: 30, sway: 26, size: 1.5 * s, alpha: 0.75 }, feather('#05060d', '#3a4166'));
  drift(f, { n: 24, seed: 7, vx: 9, vy: -40, sway: 16, size: 1 * s, alpha: 0.75 }, ember('#ffc48a', '#ff3a1c'));
};

const set: Draw = (f) => {
  const { g, w, h, s, t, x, y, d } = f;
  const out = 1 - smooth(seg(t, 0.36, d - 0.1));
  const R = 46 * s * outBack(seg(t, 0, 0.18)) * (1 + 0.5 * inCubic(seg(t, 0.36, d)));
  f.air({ kind: 'fire', colors: FIRE, density: 0.42, scale: 5, speed: 1.6, size: 0.26, alpha: 0.75 * hold(t, 0, 0.16, 0.34, d) });
  f.air({ kind: 'swirl', colors: FIRE, x: x / w, y: y / h, size: (82 * s) / h, scale: 4, speed: 5, density: 0.8, alpha: out, blend: 'lighter' });
  layer(g, out, () => {
    g.translate(x, y);
    iris(g, Math.max(0.1, R), outCubic(seg(t, 0, 0.55)) * 9, 0);
  });
  ring(g, x, y, outCubic(seg(t, 0.12, 0.55)) * 230 * s, 6 * s, '#ff3a2c', 0.8 * (1 - seg(t, 0.15, 0.55)));
  sparks(f, { x, y, t, n: 40, seed: 5, colors: ['#ffe0a0', '#ff5a1c'], speed: 720 * s, life: 0.65, size: 2.3 * s });
};

const climax: Draw = (f) => {
  const { g, w, h, s, t } = f;
  const [cx, cy, turn] = [w / 2, h * 0.4, 1.32];
  const W = Math.min(w * 1.06, h * 0.95);
  f.fade(smooth(seg(t, 0, 0.14)) * (1 - smooth(seg(t, 2.6, 2.88))));
  g.save();
  shake(f, 3 * hold(t, 0.6, 0.8, 1.2, 1.3) + 16 * hit(t, turn, 0.5));
  // El mundo se vuelve rojo al fundirse las aspas
  const red = smooth(seg(t, turn, turn + 0.12));
  fill(f, vertical(f, [[0, '#04050c'], [0.5, '#141a34'], [1, '#05060d']]));
  fill(f, vertical(f, [[0, '#2a0208'], [0.45, '#d0141c'], [0.8, '#5a0510'], [1, '#0a0206']]), red);
  if (red) {
    layer(g, red, () => {
      g.fillStyle = '#0a0206';
      g.beginPath();
      g.arc(cx, h * 0.36, Math.min(w, h) * 0.46, 0, TAU);
      g.fill();
    });
    glow(g, cx, h * 0.36, Math.min(w, h) * 0.8, '#ff2a2c', 0.4);
  }
  f.air({ kind: 'smoke', colors: red > 0.5 ? ['#ff5a4a', '#8f0c18', '#150208'] : ['#4a5a9c', '#1c2246', '#05060d'], density: 0.5, scale: 1.8, speed: 0.12, size: -1.1, x: 0.5, y: 0.4, alpha: 0.7 });
  // 1. Se abre  2. giran las aspas  3. se funden
  const blink = outBack(seg(t, 0.16, 0.42)) * (1 - 0.92 * hit(t, turn - 0.05, 0.12));
  const spin = inCubic(seg(t, 0.5, turn)) * 26 + seg(t, turn, 2.9) * 5;
  const zoom = lerp(0.9, 1.06, seg(t, 0.2, turn)) + 0.12 * outBack(seg(t, turn, turn + 0.25));
  glow(g, cx, cy, W * 0.55, '#ff1c24', 0.35 + 0.35 * seg(t, 0.5, turn));
  eye(f, cx, cy, W * zoom, clamp(blink, 0.02, 1.1), spin, outBack(seg(t, turn, turn + 0.28)));
  f.air({ kind: 'swirl', colors: ['#ffd0a0', '#ff2a2c', '#5a0510'], x: 0.5, y: cy / h, size: (W * 0.25 * zoom) / h, scale: 4.2, speed: 4, density: 0.5, alpha: 0.6 * hold(t, 0.7, 1.1, turn + 0.2, turn + 0.7), blend: 'lighter' });
  const u = t - turn;
  ring(g, cx, cy, outExpo(seg(u, 0, 0.5)) * Math.hypot(w, h) * 0.6, 16 * s, '#ff5a4a', 1 - seg(u, 0.05, 0.5));
  speedLines(f, cx, cy, '#ffd0c8', 0.55 * hit(u, 0, 0.4), 0.32, 80, 4);
  // 4. Fuego negro y cuervos
  flock(f, cx, cy, u - 0.02, 34, 9);
  f.air({ kind: 'fire', colors: BLACK, density: 0.62, scale: 3.4, speed: 1.1, size: lerp(0.05, 0.4, outCubic(seg(u, 0.1, 0.8))), alpha: smooth(seg(u, 0.1, 0.3)), seed: 4 });
  drift(f, { n: 40, seed: 7, vx: 20, vy: -190, sway: 18, size: 1.4 * s, alpha: 0.4 + 0.6 * red }, ember('#ffd0a0', '#ff2a1c'));
  vignette(f, '#030208', 0.8, 0.44);
  fill(f, '#ffe0dc', 0.8 * hit(u, 0, 0.18));
  title(f, f.word, { y: h * 0.76, t: u - 0.28, size: 90, fill: ['#ffffff', '#ffd4d0', '#ff2a34'], stroke: '#060309', glow: '#ff1c24', tilt: -0.05 });
  g.restore();
};

const start: Draw = (f) => {
  const { g, w, h, s, t, d } = f;
  const blow = 0.34;
  f.fade(smooth(seg(t, 0, 0.12)) * (1 - smooth(seg(t, d - 0.34, d))));
  g.save();
  shake(f, 7 * hold(t, blow, blow + 0.08, 0.8, 1.2));
  fill(f, vertical(f, [[0, '#05060d'], [0.7, '#1a1f44'], [1, '#3a0c14']]));
  glow(g, w / 2, h * 0.28, 330 * s, '#c0141c', 0.7);
  // Gran bola de fuego: crece desde abajo y queda detrás del emblema
  const k = outCubic(seg(t, blow, 0.95));
  f.air({ kind: 'fire', colors: FIRE, density: 0.7, scale: 2.8, speed: 1.6, size: lerp(0.02, 0.85, k), alpha: smooth(seg(t, blow - 0.06, blow + 0.1)) });
  f.air({ kind: 'swirl', colors: FIRE, x: 0.5, y: lerp(1.1, 0.68, k), size: lerp(0.1, 0.36, k), scale: 3.4, speed: 3.4, density: 0.95, alpha: smooth(seg(t, blow, blow + 0.15)), blend: 'lighter' });
  crest(f, w / 2, h * 0.27, Math.min(w * 0.6, h * 0.34) * lerp(1.3, 1, outExpo(seg(t, 0.02, 0.3))), smooth(seg(t, 0.02, 0.14)), '#060309');
  sparks(f, { x: w / 2, y: h, t: t - blow, n: 90, seed: 3, colors: ['#fff0b8', '#ff7a1c'], speed: 1500 * s, life: 1.1, angle: -Math.PI / 2, spread: 2, size: 2.8 * s });
  drift(f, { n: 34, seed: 7, vx: 16, vy: -260, size: 1.3 * s }, ember('#ffe0b0', '#ff5a1c'));
  vignette(f, '#04040a', 0.75, 0.42);
  title(f, f.word, { y: h * 0.64, t: t - 0.5, size: 86, fill: ['#ffffff', '#ffe0c4', '#ff4a2c'], stroke: '#060309', glow: '#ff3a1c' });
  g.restore();
};

const rest: Draw = (f) => {
  const { g, t, d } = f;
  const a = hold(t, 0, 0.1, 0.45, d);
  vignette(f, '#d0141c', a * 0.75, 0.48);
  f.air({ kind: 'fire', colors: FIRE, density: 0.35, scale: 5, speed: 1.3, size: 0.17, alpha: a });
  badge(f, a, '#060309', '#ff3a2c', (x, y, r) => {
    g.translate(x, y);
    iris(g, r * 0.92, t * 7, 0);
  });
};
const view: Draw = (f) => {
  const { g, w, h, s, k } = f;
  layer(g, Math.sin(k * Math.PI), () => {
    const r = rng(6);
    for (let i = 0; i < 16; i++) {
      const [a, b, z] = [r(), r(), lerp(1.2, 2.6, r()) * s];
      g.save();
      g.translate(lerp(-80, w + 80, k * 1.2 + a * 0.5 - 0.35), h * b - k * 60 * s);
      g.scale(z, z);
      if (i % 3) feather('#05060d', '#6a2a3a')(g, i, k * 5 + i);
      else crow(g, i, k * 3 + i);
      g.restore();
    }
  });
};
const enter: Draw = (f) => {
  const { g, w, h, s, t, d } = f;
  // El fuego negro cubre todo y se consume hacia arriba
  const burn = smooth(seg(t, 0.4, d));
  const y = lerp(h * 1.15, -h * 0.25, burn);
  layer(g, 1 - seg(t, 0.4, 0.62), () => {
    fill(f, '#060409');
    glow(g, w / 2, h * 0.45, 300 * s, '#d0141c', 0.7);
    eye(f, w / 2, h * 0.45, Math.min(w * 0.94, h * 0.8), outBack(seg(t, 0.03, 0.24)) * (1 - seg(t, 0.36, 0.42)) + 0.01, t * 16, 0);
  });
  layer(g, 1 - seg(t, d - 0.15, d), () => {
    f.air({ kind: 'fire', colors: BLACK, density: 0.75, scale: 3, speed: 1.4, size: lerp(1.6, 0.02, burn), alpha: smooth(seg(t, 0.25, 0.4)) });
  });
  sparks(f, { x: w / 2, y: Math.min(h, y), t: t - 0.4, n: 70, seed: 6, colors: ['#ffd0a0', '#ff2a1c'], speed: 1100 * s, life: 0.6, size: 2.6 * s });
};

export const scene: Scene = { live, veil: 0.2, set, climax, start, rest, view, enter };
