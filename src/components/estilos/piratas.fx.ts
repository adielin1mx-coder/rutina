import { badge, cached, crest, debris, drift, ember, fill, glow, layer, ring, sparks, speedLines, title, vertical, vignette } from '../fx/draw';
import { hit, hold, inCubic, lerp, outBack, outCubic, rng, seg, shake, smooth, type Draw, type Frame, type Scene } from '../fx/frame';
import { markAt } from './marca';
import { ship, wave, type ShipColors } from '../fx/sea';

const NIGHT: [string, string, string] = ['#dff4ff', '#2f7aa0', '#07182c'];
const SMOKE: [string, string, string] = ['#fff2dc', '#9a8a7c', '#2c2420'];
const WOOD = ['#8a5a34', '#6a4024', '#a87444'];
const SHIP: ShipColors = { hull: ['#8a5630', '#3a2012'], trim: '#e0b04a', sail: ['#fff6e2', '#c9b28a'], line: '#1a0f0a', stripe: 'rgb(178 32 30 / 0.9)' };
const TAU = Math.PI * 2;

const stars = (f: Frame, alpha: number) => {
  const r = rng(2);
  f.g.fillStyle = '#ffffff';
  for (let i = 0; i < 70; i++) {
    f.g.globalAlpha = alpha * (0.35 + 0.65 * Math.abs(Math.sin(f.t * 1.5 + i)));
    f.g.fillRect(r() * f.w, r() * f.h * 0.5, 1.6 * f.s, 1.6 * f.s);
  }
  f.g.globalAlpha = 1;
};
function moon(f: Frame, x: number, y: number, r: number, alpha: number) {
  glow(f.g, x, y, r * 3, '#a8c8e8', 0.55 * alpha);
  layer(f.g, alpha, () => {
    f.g.fillStyle = '#fff6dc';
    f.g.beginPath();
    f.g.arc(x, y, r, 0, TAU);
    f.g.fill();
    f.g.fillStyle = 'rgb(180 160 120 / 0.28)';
    for (const [a, b, c] of [[-0.3, -0.2, 0.2], [0.3, 0.1, 0.28], [-0.1, 0.42, 0.15], [0.32, -0.45, 0.12]]) {
      f.g.beginPath();
      f.g.arc(x + a * r, y + b * r, c * r, 0, TAU);
      f.g.fill();
    }
  });
}
/** Bandera negra que ondea por tiras. */
function flag(f: Frame, x: number, y: number, wide: number, k: number) {
  const { g } = f;
  const tall = wide * 0.7;
  const cloth = cached(`bandera-${f.emblem ? 1 : 0}`, 700, 490, (c) => {
    c.fillStyle = '#0d0b10';
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(690, 8);
    for (let i = 0; i <= 10; i++) c.lineTo(690 - (i % 2) * 34, 8 + i * 47);
    c.lineTo(0, 490);
    c.fill();
    if (f.emblem) c.drawImage(f.emblem, 150, 42, 400, 400);
  });
  const N = 40;
  for (let i = 0; i < N; i++) {
    const u = i / N;
    const lift = Math.sin(u * 6.5 - f.t * 9) * tall * 0.075 * u * k;
    g.drawImage(cloth, u * 700, 0, 700 / N + 1, 490, x + u * wide * k, y + lift, (wide / N) * k + 0.8, tall);
    const shade = Math.cos(u * 6.5 - f.t * 9);
    g.fillStyle = shade > 0 ? `rgb(255 255 255 / ${shade * 0.13 * u})` : `rgb(0 0 0 / ${-shade * 0.32 * u})`;
    g.fillRect(x + u * wide * k, y + lift + tall * 0.02, (wide / N) * k + 0.8, tall * 0.95);
  }
}
/** Cartel de recompensa: papel viejo con el emblema y la palabra del momento. */
function poster(f: Frame, x: number, y: number, wide: number, tilt: number) {
  const { g } = f;
  const tall = wide * 1.36;
  const paper = cached(`cartel-${f.word}-${f.emblem ? 1 : 0}`, 640, 870, (c, w, h) => {
    const r = rng(9);
    const edge = () => {
      c.beginPath();
      for (let i = 0; i <= 24; i++) c.lineTo(14 + (i / 24) * (w - 28), 12 + r() * 9);
      for (let i = 0; i <= 30; i++) c.lineTo(w - 12 - r() * 9, 14 + (i / 30) * (h - 28));
      for (let i = 24; i >= 0; i--) c.lineTo(14 + (i / 24) * (w - 28), h - 12 - r() * 9);
      for (let i = 30; i >= 0; i--) c.lineTo(12 + r() * 9, 14 + (i / 30) * (h - 28));
      c.closePath();
    };
    edge();
    const l = c.createRadialGradient(w / 2, h / 2, 90, w / 2, h / 2, h * 0.66);
    l.addColorStop(0, '#f6e4b8');
    l.addColorStop(0.7, '#e2c488');
    l.addColorStop(1, '#a87a42');
    c.fillStyle = l;
    c.fill();
    c.save();
    c.clip();
    for (let i = 0; i < 260; i++) {
      c.fillStyle = `rgb(96 58 24 / ${r() * 0.12})`;
      c.beginPath();
      c.arc(r() * w, r() * h, r() * 22, 0, TAU);
      c.fill();
    }
    c.strokeStyle = 'rgb(90 56 26 / 0.3)';
    c.lineWidth = 2;
    for (const p of [0.34, 0.67]) {
      c.beginPath();
      c.moveTo(0, h * p);
      c.lineTo(w, h * p + 6);
      c.stroke();
    }
    c.restore();
    const text = (word: string, size: number, yy: number, max: number) => {
      c.font = f.font.replace('%', String(size));
      const k = Math.min(1, max / c.measureText(word).width);
      c.font = f.font.replace('%', String(size * k));
      c.fillText(word, w / 2, yy);
    };
    c.fillStyle = '#2c1709';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    text('SE BUSCA', 150, 112, 540);
    c.lineWidth = 9;
    c.strokeStyle = '#2c1709';
    c.strokeRect(74, 190, w - 148, 400);
    const sky = c.createLinearGradient(0, 190, 0, 590);
    sky.addColorStop(0, '#2f6a8a');
    sky.addColorStop(1, '#c9d8b0');
    c.fillStyle = sky;
    c.fillRect(79, 195, w - 158, 390);
    if (f.emblem) c.drawImage(f.emblem, w / 2 - 180, 210, 360, 360);
    c.fillStyle = '#2c1709';
    text(f.word, 150, 676, 530);
    text('VIVO Y MÁS FUERTE', 58, 782, 500);
  });
  layer(g, 1, () => {
    g.translate(x, y);
    g.rotate(tilt);
    g.shadowColor = 'rgb(0 0 0 / 0.6)';
    g.shadowBlur = 40;
    g.shadowOffsetY = 16;
    g.drawImage(paper, -wide / 2, -tall / 2, wide, tall);
  });
}

const live: Draw = (f) => {
  const { w, h, s, t } = f;
  const m = markAt(f, 'piratas');
  moon(f, m.x, m.y, m.r * 1.08, 0.12); // luna llena detrás de la calavera
  f.air({ kind: 'smoke', colors: ['#9ab8d8', '#2a4468', '#08121f'], density: 0.42, scale: 1.6, speed: 0.05, size: -1.1, x: 0.6, y: 0.2, alpha: 0.4 });
  ship(f, 'pirata', w * (0.2 + 0.05 * Math.sin(t * 0.1)), h * 0.885 + Math.sin(t * 0.8) * 4 * s, 120 * s, Math.sin(t * 0.8) * 0.05, SHIP, f.emblem, 0.3);
  f.air({ kind: 'water', colors: NIGHT, density: 0.45, scale: 6, speed: 0.6, size: 0.13, alpha: 0.65 });
  f.air({ kind: 'water', colors: NIGHT, density: 0.6, scale: 4, speed: 0.8, size: 0.07, seed: 3, alpha: 0.75 });
};

const set: Draw = (f) => {
  const { g, w, h, s, t, x, y, d } = f;
  // La bala llega, revienta y deja astillas
  const at = 0.13;
  const k = seg(t, 0, at);
  const u = t - at;
  if (u < 0) {
    const [bx, by] = [lerp(-30, x, k), lerp(h * 0.86, y, outCubic(k))];
    glow(g, bx, by, 60 * s, '#ff9a3c', 0.9);
    g.fillStyle = '#17120f';
    g.beginPath();
    g.arc(bx, by, 15 * s, 0, TAU);
    g.fill();
    return;
  }
  f.air({ kind: 'smoke', colors: SMOKE, density: 0.72, scale: 4.2, speed: 0.6, size: -lerp(0.05, 0.13, outCubic(seg(u, 0, 0.4))), x: x / w, y: y / h, alpha: 0.85 * (1 - seg(u, 0.12, d - at)) });
  glow(g, x, y, 190 * s, '#ffb04a', hit(u, 0, 0.3));
  glow(g, x, y, 80 * s, '#ffffff', hit(u, 0, 0.16));
  debris(f, { x, y, t: u, n: 22, seed: 5, colors: WOOD, edge: '#1f1008', speed: 900 * s, life: 0.62, gravity: 1300 * s, size: 8 * s, long: 3.2, spin: 22 });
  sparks(f, { x, y, t: u, n: 34, seed: 3, colors: ['#fff0c0', '#ff8a2c'], speed: 950 * s, life: 0.42, size: 2.6 * s });
  ring(g, x, y, outCubic(seg(u, 0, 0.35)) * 170 * s, 5 * s, '#ffe0a8', 0.8 * (1 - seg(u, 0.03, 0.35)));
};

const climax: Draw = (f) => {
  const { g, w, h, s, t } = f;
  const [cx, burst, drop] = [w / 2, 0.86, 1.72];
  f.fade(smooth(seg(t, 0, 0.14)) * (1 - smooth(seg(t, 2.6, 2.88))));
  g.save();
  shake(f, 13 * hit(t, burst, 0.5) + 15 * hit(t, drop + 0.14, 0.4));
  fill(f, vertical(f, [[0, '#050d1f'], [0.4, '#1d4468'], [0.62, '#7a9cb0'], [1, '#04101e']]));
  stars(f, 1);
  const R = Math.min(w * 0.36, h * 0.22);
  moon(f, cx, h * 0.34, R, 1);
  f.air({ kind: 'smoke', colors: ['#c8d8e8', '#3a5a80', '#081426'], density: 0.46, scale: 1.8, speed: 0.1, size: -1, x: 0.5, y: 0.3, alpha: 0.75 });
  // 1. La ola se levanta  2. el barco la rompe
  const sea = h * 0.7;
  f.air({ kind: 'water', colors: NIGHT, density: 1, scale: 5, speed: 0.9, size: 0.34, seed: 2 });
  const up = outCubic(seg(t, 0.05, 0.75));
  const fall = inCubic(seg(t, burst, burst + 0.7));
  const S = Math.min(w * 1.04, h * 0.7);
  const jump = outBack(seg(t, 0.5, burst + 0.24));
  const bob = Math.sin(t * 2.6) * 0.03;
  ship(f, 'pirata', cx + lerp(-w * 0.75, 0, jump), sea + lerp(90, 14, jump) * s, S, lerp(-0.34, 0.02, seg(t, 0.5, burst + 0.35)) + bob, SHIP, f.emblem);
  // 3. La bandera se iza en el palo mayor
  const hoist = outCubic(seg(t, 1.04, 1.4));
  if (hoist > 0) flag(f, cx + lerp(-w * 0.75, 0, jump) + bob * S * 0.7, sea - S * 0.77 + (1 - hoist) * S * 0.3, S * 0.34, hoist);
  const H = Math.min(h * 0.58, w * 1.25);
  if (fall < 1) wave(f, cx + w * 0.14 - fall * w * 0.35, sea + h * 0.12 + (1 - up) * H + fall * H * 1.5, Math.max(w * 0.8, H * 0.9), H, -1, ['#f4fbff', '#3f93b8', '#0b2c4c'], '#061626');
  const u = t - burst;
  for (const dir of [-1, 1]) debris(f, { x: cx + dir * w * 0.12, y: sea - 40 * s, t: u + 0.08, n: 46, seed: 20 + dir, colors: ['#ffffff', '#cdeaf6', '#8fcbe2'], drops: true, speed: 1200 * s, life: 1.1, gravity: 1500 * s, size: 15 * s, angle: -Math.PI / 2 + dir * 0.5, spread: 1.5 });
  f.air({ kind: 'smoke', colors: ['#ffffff', '#b8dcec', '#4a8aac'], density: 0.72, scale: 3, speed: 0.7, size: 0.62, alpha: 0.85 * hold(t, burst - 0.12, burst + 0.05, burst + 0.15, burst + 0.65) });
  f.air({ kind: 'water', colors: ['#f4fbff', '#2b7ea6', '#061a30'], density: 1, scale: 4, speed: 1.2, size: 0.24, seed: 5 });
  vignette(f, '#020812', 0.75, 0.44);
  // 4. El cartel cae de golpe
  const v = t - drop;
  if (v > 0) {
    fill(f, '#04101e', 0.42 * seg(v, 0, 0.14));
    const z = lerp(2.4, 1, inCubic(seg(v, 0, 0.14))) * (1 + 0.04 * Math.sin(seg(v, 0.14, 0.4) * Math.PI));
    const p = v - 0.14;
    speedLines(f, cx, h * 0.46, '#fff0cc', 0.75 * hit(p, 0, 0.4), 0.4, 80, 3);
    f.air({ kind: 'smoke', colors: SMOKE, density: 0.6, scale: 3, speed: 0.4, size: -lerp(0.3, 0.6, outCubic(seg(p, 0, 0.6))), x: 0.5, y: 0.46, alpha: p < 0 ? 0 : 0.6 * hit(p, 0, 0.8) });
    // Monedas de oro, detrás del cartel para no tapar el emblema
    if (p > 0) {
      const r = rng(6);
      for (let i = 0; i < 60 * f.q; i++) {
        const [a, sp, z2] = [-Math.PI / 2 + (r() - 0.5) * 2.6, lerp(500, 1500, r()) * s, lerp(6, 14, r()) * s];
        const [mx, my] = [cx + Math.cos(a) * sp * p * 0.8, h * 0.5 + Math.sin(a) * sp * p * 0.8 + 1100 * s * p * p];
        const face = Math.cos(p * 14 + i);
        g.fillStyle = '#7a4a0c';
        g.beginPath();
        g.ellipse(mx, my, z2 * Math.abs(face) + 1.4, z2, 0.3, 0, TAU);
        g.fill();
        g.fillStyle = face > 0 ? '#ffd65a' : '#e0a02c';
        g.beginPath();
        g.ellipse(mx - 1, my - 1, z2 * Math.abs(face) * 0.8 + 0.6, z2 * 0.84, 0.3, 0, TAU);
        g.fill();
      }
    }
    layer(g, seg(v, 0, 0.06), () => poster(f, cx, h * 0.46, Math.min(w * 0.74, h * 0.46) * z, lerp(0.3, -0.05, seg(v, 0, 0.14)) + 0.02 * Math.sin(v * 22) * hit(v, 0.14, 0.6)));
  }
  fill(f, '#fff6dc', 0.4 * hit(t, drop + 0.14, 0.2));
  g.restore();
};

const start: Draw = (f) => {
  const { g, w, h, s, t, d } = f;
  f.fade(smooth(seg(t, 0, 0.1)) * (1 - smooth(seg(t, d - 0.32, d))));
  const boom = 0.34;
  g.save();
  shake(f, 11 * hit(t, boom, 0.45));
  // ¡A zarpar! Amanecer, el barco avanza y truenan los cañones
  fill(f, vertical(f, [[0, '#123a68'], [0.35, '#e08a4a'], [0.6, '#ffd98a'], [1, '#0b2c4c']]));
  f.air({ kind: 'rays', colors: ['#fff6cc', '#ffb45a', '#a8482c'], x: 0.5, y: 0.6, size: 1.1, scale: 5, speed: 0.2, density: 0.5, alpha: 0.6, blend: 'lighter' });
  glow(g, w / 2, h * 0.6, 330 * s, '#fff0b8', 0.8);
  f.air({ kind: 'smoke', colors: ['#fff0d8', '#e09a6a', '#5a3a4c'], density: 0.42, scale: 1.7, speed: 0.08, size: -1, x: 0.5, y: 0.2, alpha: 0.7 });
  const S = Math.min(w * 1.02, h * 0.62) * lerp(0.72, 1.06, outCubic(seg(t, 0, d)));
  const [x, y] = [w * lerp(0.42, 0.52, seg(t, 0, d)), h * 0.7];
  f.air({ kind: 'water', colors: ['#fff6dc', '#3f93b0', '#0b2c4c'], density: 1, scale: 5, speed: 1, size: 0.34, seed: 2 });
  ship(f, 'pirata', x, y, S, 0.05 * Math.sin(t * 3 + 2), SHIP, f.emblem);
  for (let i = 0; i < 4; i++) {
    const u = t - boom - i * 0.07;
    const [mx, my] = [x - S * 0.14 + i * S * 0.105, y - S * 0.06];
    glow(g, mx, my, 100 * s, '#ffc45a', hit(u, 0, 0.24));
    sparks(f, { x: mx, y: my, t: u, n: 18, seed: 4 + i, colors: ['#fff0c0', '#ff8a2c'], speed: 900 * s, life: 0.4, angle: 1.3, spread: 0.9, size: 2.6 * s });
  }
  f.air({ kind: 'smoke', colors: SMOKE, density: 0.66, scale: 3, speed: 0.5, size: -lerp(0.08, 0.2, outCubic(seg(t, boom, 1.2))), x: x / w, y: (y + S * 0.02) / h, alpha: hold(t, boom, boom + 0.1, 0.6, 1.2) * 0.8 });
  f.air({ kind: 'water', colors: ['#fff6dc', '#2b7ea6', '#081f38'], density: 1, scale: 4, speed: 1.4, size: 0.25, seed: 5 });
  vignette(f, '#081226', 0.6, 0.5);
  g.restore();
  title(f, f.word, { y: h * 0.83, t: t - boom - 0.12, size: 104, fill: ['#fffaf0', '#ffe0a0', '#e09a2c'], stroke: '#160a08', glow: '#ffc45a', tilt: -0.04 });
};

const rest: Draw = (f) => {
  const { s, t, d } = f;
  const a = hold(t, 0, 0.1, 0.45, d);
  vignette(f, '#ffb04a', 0.6 * a, 0.52);
  f.air({ kind: 'water', colors: ['#f4fbff', '#3f93b8', '#0b2c4c'], density: 0.85, scale: 5, speed: 1.8, size: 0.12 * a + 0.001, alpha: a });
  badge(f, a, '#081426', '#ffc45a');
  drift(f, { n: 14, seed: 5, vx: 20, vy: -120, size: 1.2 * s, alpha: a }, ember('#ffe2a0', '#ff9a2c'));
};
const view: Draw = (f) => {
  f.air({ kind: 'water', colors: ['#f4fbff', '#3f93b8', '#0b2c4c'], density: 0.6, scale: 4.5, speed: 3, size: Math.sin(f.k * Math.PI) * 0.52, alpha: 0.75, t: f.t + 2 });
};
const enter: Draw = (f) => {
  const { w, h, s, t, d } = f;
  // La ola se traga la pantalla y se retira
  const top = lerp(-0.05, 1.12, outCubic(seg(t, 0, 0.36))) - 1.25 * inCubic(seg(t, 0.55, d));
  f.air({ kind: 'water', colors: ['#f4fbff', '#3f93b8', '#0b2c4c'], density: 0.9, scale: 4, speed: 2, size: top + 0.06, seed: 2 });
  f.air({ kind: 'water', colors: ['#ffffff', '#2b7ea6', '#061a30'], density: 1, scale: 5, speed: 2.4, size: top });
  debris(f, { x: w / 2, y: h * (1 - Math.max(0, top) * 0.8), t: t - 0.1, n: 50, seed: 8, colors: ['#ffffff', '#cdeaf6', '#8fcbe2'], drops: true, speed: 1100 * s, life: 0.8, gravity: 1300 * s, size: 13 * s, angle: -Math.PI / 2, spread: 2.6 });
  crest(f, w / 2, h * 0.46 + inCubic(seg(t, 0.55, 0.9)) * h * 0.8, Math.min(w, h) * 0.66 * outBack(seg(t, 0.2, 0.45)), t < 0.2 ? 0 : 1, '#8fcbe2');
};

export const scene: Scene = { live, veil: 0.55, set, climax, start, rest, view, enter };
