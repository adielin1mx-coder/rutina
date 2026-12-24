import { badge, bolt, cached, cracks, debris, drift, ember, fill, glow, layer, ring, sparks, speedLines, tinted, title, vertical, vignette } from '../fx/draw';
import { hit, hold, inCubic, lerp, outBack, outCubic, outExpo, rng, seg, shake, smooth, type Draw, type Frame, type Scene } from '../fx/frame';
import busto from './titan-busto.webp';
import mano from './titan-mano.webp';

const STEAM: [string, string, string] = ['#fff4e6', '#b98f78', '#3a2019'];
const HOT: [string, string, string] = ['#ffe2b0', '#d9643a', '#4a130c'];
const STONE = ['#8d8072', '#75695d', '#a3968a', '#5f554b'];

/** La muralla: sillares con luz rasante, juntas, manchas de lluvia y remate. Se pinta una vez por tamaño. */
const wall = (f: Frame, w: number, h: number) =>
  cached('muralla', w, h, (g) => {
    const s = f.s;
    const l = g.createLinearGradient(0, 0, 0, h);
    l.addColorStop(0, '#a08f7e');
    l.addColorStop(0.18, '#74675b');
    l.addColorStop(1, '#2a231f');
    g.fillStyle = l;
    g.fillRect(0, 0, w, h);
    const r = rng(11);
    const row = 25 * s;
    for (let y = 20 * s, i = 0; y < h; y += row, i++) {
      for (let x = -(i % 2) * 31 * s; x < w; ) {
        const bw = (48 + r() * 30) * s;
        const tone = r();
        g.fillStyle = tone > 0.5 ? `rgb(255 232 205 / ${(tone - 0.5) * 0.16})` : `rgb(0 0 0 / ${(0.5 - tone) * 0.34})`;
        g.fillRect(x, y, bw, row);
        g.fillStyle = 'rgb(255 235 210 / 0.16)';
        g.fillRect(x + 1.5 * s, y + 1.5 * s, bw - 3 * s, 1.4 * s);
        g.fillStyle = 'rgb(0 0 0 / 0.5)';
        g.fillRect(x, y, bw, 1.4 * s);
        g.fillRect(x, y, 1.4 * s, row);
        for (let j = 0; j < 3; j++) {
          g.fillStyle = `rgb(0 0 0 / ${r() * 0.2})`;
          g.fillRect(x + r() * bw, y + r() * row, r() * 9 * s, r() * 2.4 * s);
        }
        x += bw;
      }
    }
    for (let i = 0; i < 26; i++) {
      const x = r() * w;
      const b = g.createLinearGradient(0, 0, 0, h * 0.7);
      b.addColorStop(0, `rgb(20 12 8 / ${0.15 + r() * 0.25})`);
      b.addColorStop(1, 'transparent');
      g.fillStyle = b;
      g.fillRect(x, 16 * s, (4 + r() * 16) * s, h * (0.2 + r() * 0.5));
    }
    // Remate de la muralla
    g.fillStyle = '#b8a795';
    g.fillRect(0, 0, w, 13 * s);
    g.fillStyle = 'rgb(255 214 170 / 0.75)';
    g.fillRect(0, 0, w, 2.2 * s);
    g.fillStyle = 'rgb(0 0 0 / 0.6)';
    g.fillRect(0, 13 * s, w, 5 * s);
  });

/** Personas diminutas sobre la muralla: dan la escala. */
function people(f: Frame, y: number, alpha: number) {
  layer(f.g, alpha, () => {
    f.g.fillStyle = '#120c0a';
    const r = rng(5);
    for (let i = 0; i < 9; i++) {
      const x = f.w * (0.05 + 0.9 * r());
      const z = f.s * (0.85 + r() * 0.35);
      f.g.beginPath();
      f.g.arc(x, y - 9.2 * z, 1.5 * z, 0, 7);
      f.g.fill();
      f.g.beginPath();
      f.g.moveTo(x - 1.4 * z, y - 7.6 * z);
      f.g.lineTo(x + 1.4 * z, y - 7.6 * z);
      f.g.lineTo(x + (3.4 + Math.sin(f.t * 9 + i)) * z, y - 1.6 * z);
      f.g.lineTo(x + 0.9 * z, y);
      f.g.lineTo(x - 1.2 * z, y);
      f.g.fill();
    }
  });
}

/** El coloso: silueta que se vuelve carne según `lit`. */
function colossus(f: Frame, cx: number, top: number, width: number, lit: number, alpha = 1) {
  const img = f.img.busto;
  if (!img?.naturalWidth) return;
  const h = (width * img.naturalHeight) / img.naturalWidth;
  layer(f.g, alpha, () => {
    f.g.drawImage(img, cx - width / 2, top, width, h);
    if (lit < 1) layer(f.g, 1 - lit, () => f.g.drawImage(tinted('busto', img, '#1c0c09'), cx - width / 2, top, width, h));
  });
  // Ojos: se encienden antes que el resto del cuerpo.
  const eye = Math.min(1, lit * 2.2) * alpha;
  for (const s of [-1, 1]) glow(f.g, cx + s * width * 0.058, top + h * 0.299, width * 0.05, '#ff9a3c', eye * 0.55 * (0.75 + 0.25 * Math.sin(f.t * 11)));
}
function hand(f: Frame, x: number, y: number, width: number, flip: boolean, lit: number) {
  const img = f.img.mano;
  if (!img?.naturalWidth) return;
  const h = (width * img.naturalHeight) / img.naturalWidth;
  f.g.save();
  f.g.translate(x, y);
  if (flip) f.g.scale(-1, 1);
  // Sombra de los dedos sobre la piedra
  layer(f.g, 0.5, () => f.g.drawImage(tinted('mano', img, '#0a0504'), -width / 2 + width * 0.03, -h * 0.2 + h * 0.09, width, h));
  f.g.drawImage(img, -width / 2, -h * 0.2, width, h);
  if (lit < 1) layer(f.g, 1 - lit, () => f.g.drawImage(tinted('mano', img, '#1c0c09'), -width / 2, -h * 0.2, width, h));
  f.g.restore();
}
const sizeOf = (f: Frame) => Math.min(f.w * 1.95, f.h * 1.12);

/* ---------- Escenas ---------- */

const live: Draw = (f) => {
  f.air({ kind: 'smoke', colors: ['#e9d3c2', '#8a6a5a', '#2c1a15'], density: 0.5, scale: 2.1, speed: 0.13, size: 1.5, alpha: 0.3 });
  f.air({ kind: 'smoke', colors: STEAM, density: 0.4, scale: 3, speed: 0.22, size: 0.4, alpha: 0.28, seed: 5 });
  drift(f, { n: 26, seed: 3, vx: 7, vy: -26, sway: 16, size: 1.1 * f.s, alpha: 0.6 }, ember('#ffd9a0', '#ff6a2a'));
};

const set: Draw = (f) => {
  const { g, s, t, x, y } = f;
  const out = 1 - smooth(seg(t, 0.42, f.d));
  f.air({ kind: 'smoke', colors: STEAM, density: 0.42, scale: 3.4, speed: 0.9, size: 0.42, alpha: 0.55 * smooth(seg(t, 0, 0.18)) * out });
  layer(g, out, () => {
    shake(f, 5 * hit(t, 0, 0.3));
    cracks(g, x, y, 235 * s, 4, outExpo(seg(t, 0, 0.16)), '#0a0605', '#ffb68a', 6.5 * s, 10);
  });
  glow(g, x, y, 150 * s, '#ff7a3c', hit(t, 0, 0.3) * 0.9);
  ring(g, x, y, outCubic(seg(t, 0, 0.4)) * 190 * s, 5 * s, '#ffb68a', 0.7 * (1 - seg(t, 0.05, 0.4)));
  debris(f, { x, y, t, n: 20, seed: 8, colors: STONE, speed: 620 * s, life: 0.75, gravity: 1500 * s, size: 10 * s });
  sparks(f, { x, y, t, n: 22, seed: 9, colors: ['#ffd9a0', '#ff7a3c'], speed: 760 * s, life: 0.45, size: 2 * s });
};

const climax: Draw = (f) => {
  const { g, w, h, s, t } = f;
  const cx = w / 2;
  const edge = h * 0.68; // borde de la muralla
  const W = sizeOf(f);
  const inn = smooth(seg(t, 0, 0.16));
  const out = 1 - smooth(seg(t, 2.55, 2.88));
  const kick = 1.86;
  f.fade(inn * out);
  g.save();
  shake(f, 7 * hit(t, 0.3, 0.35) + 9 * hit(t, 0.78, 0.3) + 7 * hit(t, 0.96, 0.3) + 20 * hit(t, kick, 0.6));

  // Cielo: anochecer cobrizo que el rayo revienta en amarillo.
  fill(f, vertical(f, [[0, '#120807'], [0.35, '#4a1a10'], [0.62, '#b4512a'], [0.7, '#e08a4a']]));
  const flash = Math.max(hit(t, 0.28, 0.26), hit(t, kick, 0.2));
  f.air({ kind: 'rays', colors: ['#fff0c4', '#ff9a4a', '#4a130c'], x: 0.5, y: 0.6, size: 1.1, scale: 5, speed: 0.4, density: 0.5, alpha: 0.35 + flash * 0.6, blend: 'lighter' });
  f.air({ kind: 'smoke', colors: ['#d98a5a', '#5a2418', '#1c0a08'], density: 0.5, scale: 2.2, speed: 0.12, size: -1.1, x: 0.5, y: 0.2, alpha: 0.75 });

  // 1. El rayo cae detrás de la muralla
  layer(g, hold(t, 0.2, 0.24, 0.42, 0.6), () => {
    bolt(g, cx + 30 * s, -20, cx, edge, 21, 9 * s, '#ffc44a', seg(t, 0.2, 0.28), 5);
    bolt(g, cx - 60 * s, -20, cx - 12 * s, edge, 33, 4 * s, '#ffb03a', seg(t, 0.24, 0.32), 3);
  });
  glow(g, cx, edge, 420 * s, '#ffd27a', hit(t, 0.28, 0.55));

  // 2. La sombra crece entre el vapor; 4. asoma y mira hacia abajo
  const rise = lerp(1, 0, outCubic(seg(t, 0.45, 1.05)));
  const loom = smooth(seg(t, 1.05, 1.55));
  const lit = smooth(seg(t, 1.0, 1.42));
  const push = outBack(seg(t, kick, kick + 0.3)) * 0.07;
  const size = W * (0.92 + loom * 0.12 + push);
  const head = edge - size * 0.545 + rise * h * 0.55 - loom * 12 * s + Math.sin(t * 5) * 1.5 * s;
  f.air({ kind: 'smoke', colors: ['#ffe9cf', '#d08a5c', '#5a2a1a'], density: 0.7, scale: 2.1, speed: 0.4, size: 1.6, alpha: 0.85 * smooth(seg(t, 0.3, 0.5)), seed: 6 });
  glow(g, cx, edge - size * 0.25, size * 0.62, '#ff8a3c', 0.6 * (1 - rise));
  colossus(f, cx, head, size, lit, smooth(seg(t, 0.42, 0.6)));
  f.air({ kind: 'smoke', colors: STEAM, density: lerp(0.5, 0.36, loom), scale: 2.5, speed: 0.55, size: lerp(0.8, 0.7, loom), alpha: lerp(0.5, 0.85, loom) * smooth(seg(t, 0.3, 0.5)), seed: 3 });

  // Muralla y gente
  const drop = 26 * s * hit(t, kick, 0.5);
  g.drawImage(wall(f, w + 40 * s, h - edge + 60 * s), -20 * s, edge + drop);
  people(f, edge + drop, 1 - seg(t, 0.78, 0.98));

  // 3. Las manos se aferran, una y luego la otra
  for (const [at, side] of [[0.76, -1], [0.94, 1]]) {
    if (t < at - 0.1) continue;
    const fall = seg(t, at - 0.1, at);
    const hx = cx + side * Math.min(W * 0.3, w * 0.35);
    if (t >= at) cracks(g, hx, edge + drop + 46 * s, 135 * s, side + 6, outExpo(seg(t, at, at + 0.2)), '#0d0806', '#d9b89a', 5 * s, 9);
    hand(f, hx, edge + drop + lerp(-190 * s, 0, inCubic(fall)) + 5 * s * hit(t, at, 0.2), W * 0.27, side > 0, smooth(seg(t, at, at + 0.3)));
    debris(f, { x: hx, y: edge + 20 * s, t: t - at, n: 26, seed: 40 + side, colors: STONE, speed: 520 * s, life: 1.2, gravity: 1100 * s, size: 12 * s, angle: -Math.PI / 2, spread: 3 });
  }

  // 5. La patada: la muralla revienta hacia quien mira
  if (t > kick) {
    const u = t - kick;
    const by = edge + (h - edge) * 0.5;
    const open = outExpo(seg(u, 0, 0.22));
    g.save();
    g.beginPath();
    const r = rng(77);
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2;
      const d = (r() * 0.35 + 0.75) * open * Math.min(w * 0.36, 210 * s);
      g[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * d, by + Math.sin(a) * d * 0.72);
    }
    g.closePath();
    g.fillStyle = '#1a0805';
    g.fill();
    g.lineWidth = 7 * s;
    g.strokeStyle = '#d6b596';
    g.stroke();
    g.clip();
    glow(g, cx, by, 240 * s, '#d9481c', 0.75);
    g.restore();
    cracks(g, cx, by, Math.max(w, 420 * s) * 0.62, 12, open, '#0a0605', '#ffc49a', 9 * s, 13);
    f.air({ kind: 'smoke', colors: STEAM, density: 0.8, scale: 2.6, speed: 0.3, size: -(0.2 + open * 0.6), x: 0.5, y: by / h, alpha: 0.6 * (1 - seg(u, 0.12, 0.6)), seed: 9 });
    speedLines(f, cx, by, '#fff1dc', 0.75 * (1 - seg(u, 0.05, 0.4)), 0.24, 90, 5);
    ring(g, cx, by, open * 520 * s, 14 * s, '#ffd9b0', 1 - seg(u, 0.02, 0.4), 0.8);
    debris(f, { x: cx, y: by, t: u, n: 60, seed: 61, colors: STONE, speed: 1500 * s, life: 1, gravity: 900 * s, size: 26 * s, spin: 11, drag: 1.4 });
    debris(f, { x: cx, y: by, t: u, n: 8, seed: 63, colors: STONE, speed: 1300 * s, life: 0.9, gravity: 700 * s, size: 74 * s, spin: 6, drag: 1 });
    sparks(f, { x: cx, y: by, t: u, n: 50, seed: 62, colors: ['#ffe2b0', '#ff8a3c'], speed: 1500 * s, life: 0.8, size: 3 * s });
  }
  vignette(f, '#080302', 0.75, 0.42);
  drift(f, { n: 30, seed: 9, vx: 30, vy: -120, sway: 20, size: 1.3 * s }, ember('#ffe2b0', '#ff6a2a'));
  fill(f, '#fff0d0', 0.62 * flash);
  title(f, f.word, { y: h * 0.82, t: t - kick - 0.08, size: 96, fill: ['#fff6ea', '#ffc79e', '#e2492b'], stroke: '#190604', glow: '#ff6a2a', tilt: -0.05 });
  // Vapor que se lleva la escena
  f.air({ kind: 'smoke', colors: STEAM, density: 0.9, scale: 1.8, speed: 0.8, size: 2.4, alpha: smooth(seg(t, 2.4, 2.7)), seed: 1 });
  g.restore();
};

const start: Draw = (f) => {
  const { g, w, h, s, t, d } = f;
  const a = smooth(seg(t, 0, 0.14)) * (1 - smooth(seg(t, d - 0.36, d)));
  f.fade(a);
  g.save();
  shake(f, 9 * hit(t, 0.42, 0.4));
  fill(f, vertical(f, [[0, '#120807'], [0.5, '#6b2a18'], [0.85, '#d9743c']]));
  const W = sizeOf(f) * 1.25;
  // De cerca: solo la mirada, que se enciende
  const lit = smooth(seg(t, 0.34, 0.6));
  colossus(f, w / 2, h * 0.46 - W * 0.26 - 16 * s * t, W * (1 + t * 0.05), lit);
  f.air({ kind: 'smoke', colors: HOT, density: 0.36, scale: 2.4, speed: 0.6, size: 1, alpha: 0.5 });
  f.air({ kind: 'smoke', colors: STEAM, density: lerp(0.62, 0.36, smooth(seg(t, 0.4, 0.7))), scale: 2.2, speed: 0.9, size: 0.6, alpha: 0.95, seed: 4 });
  speedLines(f, w / 2, h * 0.42, '#ffe8d0', 0.4 * hit(t, 0.42, 0.45), 0.4);
  glow(g, w / 2, h * 0.42, 380 * s, '#ff8a3c', hit(t, 0.42, 0.45));
  vignette(f, '#080302', 0.85, 0.36);
  drift(f, { n: 26, seed: 9, vx: 20, vy: -150, size: 1.2 * s }, ember('#ffe2b0', '#ff6a2a'));
  title(f, f.word, { y: h * 0.81, t: t - 0.42, size: 84, fill: ['#fff6ea', '#ffc79e', '#e2492b'], stroke: '#190604', glow: '#ff6a2a' });
  g.restore();
};

const rest: Draw = (f) => {
  const a = hold(f.t, 0, 0.1, 0.4, f.d);
  vignette(f, '#e2492b', 0.75 * a * (0.8 + 0.2 * Math.cos(f.t * 14)), 0.5);
  f.air({ kind: 'smoke', colors: STEAM, density: 0.5, scale: 3, speed: 1.1, size: 0.3, alpha: 0.7 * a });
  for (const x of [0, f.w]) cracks(f.g, x, f.h * 0.42, 74 * f.s, x ? 5 : 2, outExpo(seg(f.t, 0, 0.2)) * (a > 0.02 ? 1 : 0), `rgb(10 6 5 / ${a})`, `rgb(255 182 138 / ${a})`, 5 * f.s, 9);
  badge(f, a, '#160a08', '#ff8a5c');
};

const view: Draw = (f) => {
  f.air({ kind: 'smoke', colors: STEAM, density: 0.62, scale: 2.6, speed: 2.4, size: lerp(0.2, 1.5, f.k), alpha: 0.5 * Math.sin(f.k * Math.PI), t: f.t + 3 });
};

const enter: Draw = (f) => {
  const { g, w, h, s, t, d } = f;
  const a = 1 - smooth(seg(t, 0.55, d));
  layer(g, 1 - seg(t, 0.2, 0.5), () => {
    shake(f, 14 * hit(t, 0.06, 0.4));
    g.drawImage(wall(f, w + 40 * s, h + 40 * s), -20 * s, -20 * s);
    cracks(g, w / 2, h * 0.45, Math.hypot(w, h) * 0.6, 12, outExpo(seg(t, 0.02, 0.22)), '#0a0605', '#ffc49a', 11 * s, 14);
  });
  debris(f, { x: w / 2, y: h * 0.45, t: t - 0.16, n: 60, seed: 61, colors: STONE, speed: 1500 * s, life: 0.85, gravity: 1400 * s, size: 34 * s, drag: 1.2 });
  f.air({ kind: 'smoke', colors: STEAM, density: 0.75, scale: 2.4, speed: 0.6, size: 1.6, alpha: a * smooth(seg(t, 0.1, 0.24)) });
  glow(g, w / 2, h * 0.45, 420 * s, '#ff8a3c', hit(t, 0.12, 0.5));
};

export const scene: Scene = { live, veil: 0.66, set, climax, start, rest, view, enter, images: { busto, mano } };
