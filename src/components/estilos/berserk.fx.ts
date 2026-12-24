import { badge, cached, crest, curtain, debris, drift, ember, emblem, fill, glow, layer, slash, sparks, speedLines, split, title, vertical, vignette } from '../fx/draw';
import { hit, hold, inCubic, lerp, outCubic, outExpo, rng, seg, shake, smooth, type Draw, type Frame, type Scene } from '../fx/frame';
import { markAt } from './marca';

const BLOOD: [string, string, string] = ['#ff5a3c', '#8f1014', '#1c0405'];
const INK = ['#5c0508', '#8f0d10', '#3a0204', '#b3141a'];
type G = CanvasRenderingContext2D;

/** Espada enorme de hierro crudo, con la punta hacia abajo y el origen en la punta. */
function greatsword(g: G, len: number) {
  const c = cached('mandoble', 300, 1200, (p) => {
    const l = p.createLinearGradient(40, 0, 260, 0);
    [[0, '#1b1a1d'], [0.12, '#a5a3a8'], [0.17, '#5b595f'], [0.5, '#3a383d'], [0.82, '#2a282c'], [0.88, '#8f8d93'], [1, '#d8d6dc']].forEach(([k, v]) => l.addColorStop(k as number, v as string));
    p.fillStyle = l;
    p.beginPath();
    p.moveTo(44, 300);
    p.lineTo(256, 300);
    p.lineTo(262, 1050);
    p.lineTo(150, 1198);
    p.lineTo(40, 1050);
    p.fill();
    const r = rng(4);
    for (let i = 0; i < 190; i++) {
      p.strokeStyle = r() > 0.5 ? `rgb(255 255 255 / ${r() * 0.18})` : `rgb(0 0 0 / ${r() * 0.42})`;
      p.lineWidth = r() * 2.6;
      const [x, y] = [48 + r() * 204, 310 + r() * 760];
      p.beginPath();
      p.moveTo(x, y);
      p.lineTo(x + (r() - 0.5) * 70, y + r() * 70);
      p.stroke();
    }
    p.globalCompositeOperation = 'destination-out'; // mellas del filo
    for (let i = 0; i < 9; i++) {
      const y = 380 + r() * 640;
      const side = r() > 0.5 ? 262 : 40;
      p.beginPath();
      p.moveTo(side, y - 8 - r() * 9);
      p.lineTo(side + (side > 100 ? -1 : 1) * (6 + r() * 11), y);
      p.lineTo(side, y + 8 + r() * 9);
      p.fill();
    }
    p.globalCompositeOperation = 'source-over';
    p.fillStyle = '#4a484e';
    p.fillRect(18, 262, 264, 44);
    p.fillStyle = '#8b8990';
    p.fillRect(18, 262, 264, 8);
    p.fillStyle = '#2a1512';
    p.fillRect(126, 20, 48, 244);
    for (let y = 26; y < 260; y += 17) {
      p.fillStyle = '#5a2c24';
      p.beginPath();
      p.moveTo(126, y);
      p.lineTo(174, y + 10);
      p.lineTo(174, y + 18);
      p.lineTo(126, y + 8);
      p.fill();
    }
    p.fillStyle = '#6a686f';
    p.beginPath();
    p.arc(150, 20, 28, 0, 7);
    p.fill();
  });
  const w = len / 4;
  g.drawImage(c, -w / 2, -len, w, len);
}
/** Eclipse: disco negro con corona que hierve. */
function eclipse(f: Frame, x: number, y: number, r: number, alpha: number, pulse: number) {
  const { g } = f;
  glow(g, x, y, r * 3.4, '#a3171a', alpha * (0.75 + pulse * 0.25));
  f.air({ kind: 'swirl', colors: ['#ffb27a', '#e02c18', '#5a0608'], x: x / f.w, y: y / f.h, size: ((r * 2.15) / f.h) * (1 + pulse * 0.04), scale: 3.6, speed: 0.35, density: 0.8, alpha });
  layer(g, alpha, () => {
    g.fillStyle = '#040203';
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fill();
    g.strokeStyle = '#ffb08a';
    g.lineWidth = 1.6 * f.s;
    g.stroke();
  });
}
/** Colina con espadas clavadas. */
function graves(f: Frame, y: number, color: string) {
  const { g, w, h, s } = f;
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(-60, h + 60);
  for (let x = -60; x <= w + 60; x += 14) g.lineTo(x, y + Math.sin(x * 0.011) * 16 * s + Math.sin(x * 0.043 + 2) * 4 * s);
  g.lineTo(w + 60, h + 60);
  g.fill();
  const r = rng(13);
  for (let i = 0; i < Math.ceil(w / 34); i++) {
    const [x, z, tilt] = [i * 34 + r() * 24, (0.6 + r() * 0.9) * s, (r() - 0.5) * 0.6];
    g.save();
    g.translate(x, y + 12 * s);
    g.rotate(tilt);
    g.fillRect(-1.6 * z, -46 * z, 3.2 * z, 50 * z);
    g.fillRect(-9 * z, -36 * z, 18 * z, 3 * z);
    g.restore();
  }
}
/** Sangre de tinta: gotas gruesas con salpicadura. */
const blood = (f: Frame, x: number, y: number, t: number, n: number, speed: number, seed: number, angle = -0.6) => {
  debris(f, { x, y, t, n, seed, colors: INK, drops: true, speed: speed * f.s, life: 0.8, gravity: 1300 * f.s, size: 11 * f.s, angle, spread: 1.5 });
  debris(f, { x, y, t, n: n * 2, seed: seed + 1, colors: INK, drops: true, speed: speed * 1.3 * f.s, life: 0.6, gravity: 1300 * f.s, size: 3.4 * f.s, angle, spread: 2 });
};

const live: Draw = (f) => {
  const { h, t, s } = f;
  const beat = Math.max(0, Math.sin(t * 1.5)) ** 6;
  const m = markAt(f, 'berserk');
  eclipse(f, m.x, m.y, m.r * 1.12, 0.34, beat); // la marca queda dentro del disco
  layer(f.g, 0.8, () => {
    f.g.fillStyle = '#040203';
    f.g.beginPath();
    f.g.arc(m.x, m.y, m.r * 1.1, 0, 7);
    f.g.fill();
  });
  f.air({ kind: 'smoke', colors: ['#a02a22', '#3a0c0c', '#0b0505'], density: 0.5, scale: 2, speed: 0.1, size: 0.75, alpha: 0.42 });
  layer(f.g, 0.75, () => graves(f, h * 0.9, '#060304'));
  drift(f, { n: 34, seed: 2, vx: -16, vy: 20, sway: 22, size: 0.9 * s, alpha: 0.28 }, (g, _i, turn) => {
    g.rotate(turn);
    g.fillStyle = '#cbbcb4';
    g.fillRect(-1.6, -0.8, 3.2, 1.6);
  });
  drift(f, { n: 20, seed: 6, vx: 12, vy: -34, sway: 18, size: 1 * s, alpha: 0.7 }, ember('#ffb08a', '#e02a2a'));
};

const set: Draw = (f) => {
  const { g, w, h, s, t, x, y } = f;
  // Primero la hoja de hierro, luego el tajo de luz y la tinta
  slash(g, { x0: x - w * 1.25, y0: y + h * 0.3, x1: x + w * 0.35, y1: y - h * 0.1, bend: -46 * s, width: 34 * s, color: '#d0161c', core: '#1a0506', k: seg(t, 0, 0.62), trail: 0.95 });
  slash(g, { x0: x - w * 1.25, y0: y + h * 0.3, x1: x + w * 0.35, y1: y - h * 0.1, bend: -46 * s, width: 12 * s, color: '#ff5a3c', k: seg(t, 0.03, 0.5) });
  glow(g, x, y, 150 * s, '#e02a2a', hit(t, 0.08, 0.3));
  blood(f, x, y, t - 0.07, 16, 700, 5, -0.5);
  sparks(f, { x, y, t: t - 0.06, n: 34, seed: 3, colors: ['#ffe0c0', '#ff6a3c'], speed: 1000 * s, life: 0.42, angle: -0.35, spread: 1, size: 2.2 * s });
};

const climax: Draw = (f) => {
  const { g, w, h, s, t } = f;
  const [cx, cy, cut] = [w / 2, h * 0.37, 1.72];
  const inn = smooth(seg(t, 0, 0.18));
  const out = 1 - smooth(seg(t, 2.55, 2.88));
  f.fade(inn * out);
  g.save();
  g.save();
  shake(f, 5 * hit(t, 0.62, 0.5) + 3 * hold(t, 0.8, 0.9, 1.4, 1.6) + 18 * hit(t, cut, 0.5));
  fill(f, vertical(f, [[0, '#120304'], [0.5, '#5a0a0c'], [0.82, '#c22a1c'], [1, '#2a0506']]));
  f.air({ kind: 'smoke', colors: ['#d8402a', '#5a0c0e', '#120304'], density: 0.62, scale: 1.9, speed: 0.16, size: -1.2, x: 0.5, y: 0.5, alpha: 0.85 });
  // 1. El disco negro tapa la luz
  const cover = outCubic(seg(t, 0.05, 0.6));
  const R = Math.min(w * 0.36, h * 0.24);
  glow(g, cx, cy, R * 1.5, '#ffe0b0', 1 - cover);
  eclipse(f, cx + (1 - cover) * R * 1.6, cy - (1 - cover) * R * 0.6, R, 1, hit(t, 0.62, 0.5) + 0.5);
  f.air({ kind: 'rays', colors: ['#ffb08a', '#c21a1a', '#300405'], x: 0.5, y: cy / h, size: 0.9, scale: 6, speed: 0.5, density: 0.5, alpha: 0.7 * seg(t, 0.55, 0.7), blend: 'lighter' });
  // 2. La marca se graba de arriba abajo, al rojo vivo
  const burn = seg(t, 0.68, 1.32);
  if (burn > 0) {
    const z = R * 1.62;
    const line = cy - z / 2 + z * burn;
    layer(g, 1, () => {
      g.beginPath();
      g.rect(0, 0, w, line);
      g.clip();
      glow(g, cx, cy, z * 0.7, '#ff2a1c', 0.55 + 0.35 * Math.sin(t * 9));
      emblem(f, cx, cy, z, 1);
      emblem(f, cx, cy, z, 0.5 + 0.4 * Math.sin(t * 13), 0, 'lighter');
    });
    if (burn < 1) {
      sparks(f, { x: cx + Math.sin(t * 60) * z * 0.2, y: line, t: (t * 3) % 0.35, n: 26, seed: Math.floor(t * 9), colors: ['#fff0d0', '#ff7a3c'], speed: 520 * s, life: 0.4, gravity: 900 * s, size: 2.2 * s });
      glow(g, cx, line, 90 * s, '#ffb070', 0.9);
    }
    // La marca sangra luz
    const r = rng(8);
    for (let i = 0; i < 9; i++) {
      const [x, a, l] = [cx + (r() - 0.5) * z * 0.36, 1.05 + r() * 0.5, (60 + r() * 150) * s];
      const y0 = cy + z * (0.1 + r() * 0.34);
      const e = inCubic(seg(t, a, a + 0.7)) * l;
      g.fillStyle = '#d0161c';
      g.fillRect(x, y0, 2.6 * s, e);
      if (e) glow(g, x + 1.3 * s, y0 + e, 11 * s, '#ff3a22', 0.9);
    }
  }
  graves(f, h * 0.76, '#080203');
  f.air({ kind: 'fire', colors: ['#ffc07a', '#d0201c', '#3a0506'], density: 0.34, scale: 5, speed: 0.9, size: 0.34, alpha: 0.75 * seg(t, 0.5, 1) });
  drift(f, { n: 46, seed: 6, vx: 30, vy: -170, sway: 18, size: 1.3 * s }, ember('#ffd0a0', '#e02a2a'));
  // 3. La espada baja; anticipación y barrido
  if (t > 1.34 && t < cut + 0.2) {
    const wind = smooth(seg(t, 1.34, 1.64));
    const sweep = inCubic(seg(t, 1.64, cut + 0.06));
    for (let i = 0; i < 6; i++) {
      const lag = Math.max(0, sweep - i * 0.09);
      layer(g, i ? 0.22 / i : 1, () => {
        const len = Math.min(h * 0.98, w * 1.9);
        g.translate(cx + Math.min(w * 0.46, h * 0.5), h * 0.98);
        g.rotate(lerp(4.1, 3.3, wind) - lag * 2.1);
        g.translate(0, len);
        greatsword(g, len);
      });
      if (!sweep) break;
    }
  }
  vignette(f, '#050102', 0.85, 0.4);
  g.restore();
  // 4. El tajo parte la pantalla
  const angle = -0.42;
  if (t > cut) {
    const u = t - cut;
    split(f, angle, (outExpo(seg(u, 0.05, 0.4)) * 34 + u * 9) * s, '#ff3a22');
    const [dx, dy] = [Math.cos(angle) * w * 1.1, Math.sin(angle) * w * 1.1];
    slash(g, { x0: cx - dx, y0: h / 2 - dy, x1: cx + dx, y1: h / 2 + dy, width: 54 * s, color: '#ff2a1c', k: seg(u, 0, 0.5) });
    speedLines(f, cx, h / 2, '#ffd8c4', 0.55 * hit(u, 0, 0.4), 0.3, 80, 3);
    blood(f, cx - dx * 0.2, h / 2 - dy * 0.2, u, 46, 1200, 31, -0.6);
    blood(f, cx + dx * 0.2, h / 2 + dy * 0.2, u, 30, 1000, 37, 2.4);
    sparks(f, { x: cx, y: h / 2, t: u, n: 90, seed: 14, colors: ['#ffe8d0', '#ff5a3c'], speed: 1600 * s, life: 0.7, angle, spread: 0.7, size: 3 * s });
    fill(f, '#fff0e8', 0.75 * hit(u, 0, 0.16));
  }
  title(f, f.word, { y: h * 0.79, t: t - cut - 0.12, size: 88, fill: ['#fff2ea', '#ff9a80', '#c2141a'], stroke: '#120203', glow: '#ff2a1c', tilt: -0.06 });
  g.restore();
};

const start: Draw = (f) => {
  const { g, w, h, s, t, d } = f;
  const land = 0.4;
  f.fade(smooth(seg(t, 0, 0.12)) * (1 - smooth(seg(t, d - 0.34, d))));
  g.save();
  shake(f, 16 * hit(t, land, 0.45));
  fill(f, vertical(f, [[0, '#0a0304'], [0.6, '#5a0c0e'], [0.8, '#a81c18']]));
  f.air({ kind: 'smoke', colors: BLOOD, density: 0.55, scale: 2.1, speed: 0.2, size: 1.1, alpha: 0.7 });
  eclipse(f, w / 2, h * 0.3, Math.min(w * 0.3, h * 0.2), 1, 0.4);
  // El mandoble cae y se clava
  const fall = inCubic(seg(t, 0.12, land));
  g.save();
  g.translate(w / 2, lerp(-40, h * 0.79, fall));
  g.rotate(0.06 + 0.02 * Math.sin(t * 60) * hit(t, land, 0.4));
  greatsword(g, Math.min(h * 0.7, w * 1.45));
  g.restore();
  graves(f, h * 0.72, '#080203');
  const u = t - land;
  glow(g, w / 2, h * 0.73, 300 * s, '#ff5a2c', hit(t, land, 0.5));
  debris(f, { x: w / 2, y: h * 0.735, t: u, n: 34, seed: 12, colors: ['#2a1a18', '#4a2a24', '#160c0b'], speed: 900 * s, life: 0.95, angle: -Math.PI / 2, spread: 2.6, gravity: 1500 * s, size: 15 * s });
  sparks(f, { x: w / 2, y: h * 0.735, t: u, n: 60, seed: 13, colors: ['#ffe8d0', '#ff6a3c'], speed: 1200 * s, life: 0.6, angle: -Math.PI / 2, spread: 2.8, gravity: 900 * s, size: 2.6 * s });
  drift(f, { n: 30, seed: 6, vx: 20, vy: -150, size: 1.2 * s }, ember('#ffd0a0', '#e02a2a'));
  vignette(f, '#050102', 0.85, 0.4);
  title(f, f.word, { y: h * 0.82, t: u, size: 80, fill: ['#fff2ea', '#ff9a80', '#c2141a'], stroke: '#120203', glow: '#ff2a1c' });
  g.restore();
};

const rest: Draw = (f) => {
  const { w, h, s, t, d } = f;
  const a = hold(t, 0, 0.08, 0.45, d);
  vignette(f, '#c2141a', a * (0.7 + 0.3 * Math.cos(t * 13)), 0.46);
  // La marca avisa arriba, fuera de los campos
  badge(f, a, '#0a0304', '#ff3a22');
  sparks(f, { x: 0, y: h * 0.5, t, n: 22, seed: 2, colors: ['#ffb08a', '#ff3a22'], speed: 620 * s, life: 0.7, angle: 0, spread: 1.8, size: 2 * s });
  sparks(f, { x: w, y: h * 0.5, t, n: 22, seed: 3, colors: ['#ffb08a', '#ff3a22'], speed: 620 * s, life: 0.7, angle: Math.PI, spread: 1.8, size: 2 * s });
};

const view: Draw = (f) => {
  const { g, w, h, s, k } = f;
  slash(g, { x0: -40, y0: h * 0.66, x1: w + 40, y1: h * 0.34, bend: -30 * s, width: 13 * s, color: '#d0161c', k: k * 0.98 });
};

const enter: Draw = (f) => {
  const { g, w, h, s, t } = f;
  const cut = 0.42;
  curtain(f, -0.42, inCubic(seg(t, cut + 0.04, 0.95)), () => {
    fill(f, '#0a0304');
    f.air({ kind: 'smoke', colors: BLOOD, density: 0.5, scale: 2, speed: 0.2, size: -1, x: 0.5, y: 0.5, alpha: 0.45 });
    // La marca arde dentro del eclipse, no sobre el humo rojo
    const R = Math.min(w * 0.4, h * 0.3);
    eclipse(f, w / 2, h / 2, R, 1, 0.4);
    crest(f, w / 2, h / 2, R * 1.6 * lerp(1.25, 1, outExpo(seg(t, 0, 0.25))), smooth(seg(t, 0, 0.1)), '#a3171a');
  });
  const [dx, dy] = [Math.cos(-0.42) * w, Math.sin(-0.42) * w];
  slash(g, { x0: w / 2 - dx, y0: h / 2 - dy, x1: w / 2 + dx, y1: h / 2 + dy, width: 40 * s, color: '#ff2a1c', k: seg(t, cut - 0.04, cut + 0.4) });
  sparks(f, { x: w / 2, y: h / 2, t: t - cut, n: 70, seed: 5, colors: ['#ffe8d0', '#ff5a3c'], speed: 1500 * s, life: 0.55, size: 2.6 * s });
};

export const scene: Scene = { live, veil: 0.35, set, climax, start, rest, view, enter };
