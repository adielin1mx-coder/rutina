import { badge, bolt, cached, crest, debris, drift, ember, fill, glow, layer, ring, sparks, speedLines, title, vertical, vignette } from '../fx/draw';
import { hit, hold, lerp, outBack, outCubic, outExpo, rng, seg, shake, smooth, type Draw, type Frame, type Scene } from '../fx/frame';
import { markAt } from './marca';

const SPARK = '#6ab8ff';
const STONE = ['#8a8178', '#6c645c', '#a69c90'];
const GOLD = ['#ffe9a0', '#e8b43a', '#b07a18'];
const DUST: [string, string, string] = ['#f4e2c0', '#9a7e5c', '#2c2018'];
const TAU = Math.PI * 2;

/** Círculo de transmutación que se traza solo: `k` de 0 a 1. Diseño propio, con radio 1. */
function circle(f: Frame, x: number, y: number, r: number, k: number, turn: number, color: string, width: number, flat = 1, halo = SPARK) {
  if (k <= 0) return;
  const { g } = f;
  g.save();
  g.translate(x, y);
  g.scale(r, r * flat);
  g.lineCap = 'round';
  const strokes = () => {
    const arc = (l: number, a: number, b: number, from: number) => {
      const e = smooth(seg(k, a, b));
      if (!e) return;
      g.beginPath();
      g.arc(0, 0, l, from, from + TAU * e);
      g.stroke();
    };
    const poly = (n: number, l: number, a: number, b: number, rot: number) => {
      const e = seg(k, a, b) * n;
      if (!e) return;
      g.beginPath();
      for (let i = 0; i <= Math.ceil(e); i++) {
        const p = (j: number) => [Math.cos((j / n) * TAU + rot) * l, Math.sin((j / n) * TAU + rot) * l];
        const [px, py] = p(i);
        if (i <= e) g.lineTo(px, py);
        else {
          const [qx, qy] = p(i - 1);
          g.lineTo(lerp(qx, px, e % 1), lerp(qy, py, e % 1));
        }
      }
      g.stroke();
    };
    g.save();
    g.rotate(turn);
    arc(1, 0, 0.4, -1.57);
    arc(0.9, 0.06, 0.46, 1.57);
    poly(3, 0.9, 0.34, 0.74, -1.571);
    poly(3, 0.9, 0.42, 0.82, 1.571);
    g.restore();
    g.save();
    g.rotate(-turn * 1.6);
    arc(0.45, 0.4, 0.8, 0);
    arc(0.38, 0.5, 0.86, 3);
    poly(4, 0.45, 0.6, 0.94, 0.78);
    // Marcas entre los dos anillos de afuera y nudos en las puntas
    const marks = Math.floor(seg(k, 0.5, 0.9) * 36);
    for (let i = 0; i < marks; i++) {
      const a = (i / 36) * TAU;
      g.beginPath();
      g.moveTo(Math.cos(a) * 0.925, Math.sin(a) * 0.925);
      g.lineTo(Math.cos(a + (i % 3) * 0.02) * 0.975, Math.sin(a + (i % 3) * 0.02) * 0.975);
      g.stroke();
    }
    g.restore();
    const knots = seg(k, 0.74, 1);
    for (let i = 0; i < 6 && knots; i++) {
      const a = (i / 6) * TAU - 1.571 + turn;
      g.beginPath();
      g.arc(Math.cos(a) * 0.9, Math.sin(a) * 0.9, 0.1 * knots, 0, TAU);
      g.stroke();
      g.beginPath();
      g.arc(Math.cos(a) * 0.9, Math.sin(a) * 0.9, 0.035 * knots, 0, TAU);
      g.stroke();
    }
  };
  const base = g.globalAlpha;
  g.globalCompositeOperation = 'lighter';
  g.strokeStyle = halo;
  g.globalAlpha = base * 0.16;
  g.lineWidth = (width * 7) / r;
  strokes();
  g.globalAlpha = base * 0.4;
  g.lineWidth = (width * 3) / r;
  strokes();
  g.globalCompositeOperation = 'source-over';
  g.globalAlpha = base;
  g.strokeStyle = color;
  g.lineWidth = width / r;
  strokes();
  g.restore();
}
/** Centro despejado del círculo: disco oscuro con aro para que el símbolo no se cruce con las líneas. */
function core(f: Frame, x: number, y: number, r: number, alpha: number, edge: string) {
  if (r <= 0) return;
  layer(f.g, alpha, () => {
    f.g.beginPath();
    f.g.arc(x, y, r * 0.6, 0, TAU);
    f.g.fillStyle = '#140b08';
    f.g.fill();
    f.g.lineWidth = 3 * f.s;
    f.g.strokeStyle = edge;
    f.g.stroke();
  });
  crest(f, x, y, r * 1.08, alpha, '#3a1c06');
}
/** Pilar de piedra que se levanta; `gold` lo convierte en oro. */
function pillar(f: Frame, x: number, y: number, wide: number, tall: number, gold: number, seed: number) {
  if (tall <= 1) return;
  const { g } = f;
  const make = (name: string, a: string, b: string, c: string, line: string) =>
    cached(`pilar-${name}-${seed}`, 160, 700, (p, w, h) => {
      const l = p.createLinearGradient(0, 0, w, 0);
      l.addColorStop(0, c);
      l.addColorStop(0.3, a);
      l.addColorStop(0.62, b);
      l.addColorStop(1, c);
      p.fillStyle = l;
      p.beginPath();
      p.moveTo(6, h);
      p.lineTo(12, 60);
      p.lineTo(40, 8);
      p.lineTo(118, 0);
      p.lineTo(150, 50);
      p.lineTo(156, h);
      p.fill();
      p.fillStyle = 'rgb(255 255 255 / 0.3)';
      p.beginPath();
      p.moveTo(12, 60);
      p.lineTo(40, 8);
      p.lineTo(118, 0);
      p.lineTo(150, 50);
      p.lineTo(80, 72);
      p.fill();
      const r = rng(seed);
      p.strokeStyle = line;
      for (let yy = 96; yy < h; yy += 60 + r() * 26) {
        p.lineWidth = 5;
        p.beginPath();
        p.moveTo(8, yy);
        p.lineTo(80, yy + 12);
        p.lineTo(154, yy);
        p.stroke();
        p.lineWidth = 2.5;
        p.strokeRect(38 + r() * 30, yy + 18, 34, 22);
      }
    });
  const h = Math.max(tall, (wide * 700) / 160);
  g.save();
  g.beginPath();
  g.rect(x - wide, y - tall - 40, wide * 2, tall + 40);
  g.clip();
  g.drawImage(make('piedra', '#b8ada0', '#7c7268', '#38302a', 'rgb(20 14 10 / 0.55)'), x - wide / 2, y - tall, wide, h);
  if (gold > 0) {
    // El oro sube como marea
    g.beginPath();
    g.rect(x - wide, y - tall * gold, wide * 2, tall);
    g.clip();
    g.drawImage(make('oro', '#fff2b0', '#e8b43a', '#8a5410', 'rgb(110 62 8 / 0.7)'), x - wide / 2, y - tall, wide, h);
    g.fillStyle = '#fffbe0';
    if (gold < 1) g.fillRect(x - wide, y - tall * gold, wide * 2, 5 * f.s);
  }
  g.restore();
}
/** Rayos azules que recorren un círculo acostado. */
function arcs(f: Frame, x: number, y: number, r: number, flat: number, n: number, alpha: number, tall: number) {
  layer(f.g, alpha, () => {
    const step = Math.floor(f.t * 16);
    const n2 = rng(step + 3);
    for (let i = 0; i < n; i++) {
      const a = n2() * TAU;
      const [px, py] = [x + Math.cos(a) * r, y + Math.sin(a) * r * flat];
      bolt(f.g, px, py, px + (n2() - 0.5) * r * 0.7, py - tall * lerp(0.35, 1, n2()), step * 13 + i, 2.6 * f.s, SPARK, 1, 2);
      glow(f.g, px, py, 40 * f.s, SPARK, 0.8);
    }
  });
}

const live: Draw = (f) => {
  const { g, s, t } = f;
  const m = markAt(f, 'alquimista');
  layer(g, 0.24, () => circle(f, m.x, m.y, m.r * 2.5, 1, t * 0.09, '#ffcf6a', 1.7 * s, 1, '#ffb03a'));
  f.air({ kind: 'smoke', colors: ['#e8c890', '#6a4a30', '#1c130d'], density: 0.42, scale: 1.8, speed: 0.07, size: 1, alpha: 0.32 });
  drift(f, { n: 24, seed: 7, vx: 6, vy: -28, sway: 16, size: 0.95 * s, alpha: 0.75 }, ember('#fff0b8', '#ffb03a'));
  // De vez en cuando, un chispazo azul entre los nudos
  const beat = t % 5.5;
  if (beat < 0.35) layer(g, 0.5 * (1 - beat / 0.35), () => bolt(g, m.x - m.r * 2.2, m.y, m.x + m.r * 1.4, m.y + m.r * 1.8, Math.floor(t / 5.5) + Math.floor(beat * 14), 1.8 * s, SPARK, 1, 2));
};

const set: Draw = (f) => {
  const { g, s, t, x, y, d, w } = f;
  const a = 1 - smooth(seg(t, 0.42, d));
  const clap = 0.1;
  ring(g, x, y, outCubic(seg(t, 0, 0.3)) * 130 * s, 5 * s, '#ffe9a0', 1 - seg(t, 0.02, 0.3));
  layer(g, a, () => circle(f, x, y, 92 * s, seg(t, 0, 0.3), t * 2.4, '#eaf6ff', 2.4 * s));
  glow(g, x, y, 170 * s, SPARK, 0.65 * hit(t, clap, 0.55));
  layer(g, t > clap ? 1 - smooth(seg(t, 0.34, 0.6)) : 0, () => {
    const step = Math.floor(t * 18);
    const r = rng(step);
    for (let i = 0; i < 5; i++) {
      const q = r() * TAU;
      const l = lerp(110, 230, r()) * s;
      bolt(g, x, y, Math.max(8, Math.min(w - 4, x + Math.cos(q) * l)), y + Math.sin(q) * l, step * 7 + i, 2.6 * s, SPARK, 1, 2);
    }
  });
  sparks(f, { x, y, t: t - clap, n: 40, seed: 4, colors: ['#ffffff', SPARK, '#ffd05a'], speed: 850 * s, life: 0.5, gravity: 500 * s, size: 2.4 * s });
  debris(f, { x, y, t: t - clap, n: 12, seed: 8, colors: STONE, edge: '#1c140e', speed: 520 * s, life: 0.62, gravity: 1200 * s, size: 8 * s });
};

const climax: Draw = (f) => {
  const { g, w, h, s, t } = f;
  const [cx, floor, spark, turn] = [w / 2, h * 0.72, 0.84, 1.66];
  const R = Math.min(w * 0.62, h * 0.42);
  f.fade(smooth(seg(t, 0, 0.14)) * (1 - smooth(seg(t, 2.6, 2.88))));
  const gold = smooth(seg(t, turn, turn + 0.42));
  g.save();
  shake(f, 9 * hit(t, spark, 0.4) + 5 * hold(t, spark, 1, 1.4, 1.6) + 12 * hit(t, turn, 0.4));
  fill(f, vertical(f, [[0, '#0c0a14'], [0.55, '#22304c'], [0.72, '#4a4440'], [1, '#120c0a']]));
  fill(f, vertical(f, [[0, '#2c1404'], [0.45, '#a8661a'], [0.72, '#f0b84a'], [1, '#4a2408']]), gold);
  f.air({ kind: 'rays', colors: gold > 0.4 ? ['#ffe9a0', '#d9942c', '#8a4c10'] : ['#e8f6ff', '#5aa8ff', '#1c3a7a'], x: 0.5, y: floor / h, size: 1.15, scale: 7, speed: 0.6, density: 0.55, alpha: 0.75 * smooth(seg(t, spark - 0.1, spark + 0.1)), blend: 'lighter' });
  f.air({ kind: 'smoke', colors: gold > 0.4 ? ['#fff4cc', '#e0a84a', '#6a3a10'] : ['#a8bcd8', '#3a4660', '#0c0a14'], density: 0.5, scale: 1.8, speed: 0.12, size: 1.4, alpha: 0.6 });
  // Suelo de losas en perspectiva
  g.fillStyle = vertical(f, [[0, gold > 0.5 ? '#e8b04a' : '#5c5650'], [1, gold > 0.5 ? '#6a3c0c' : '#1a1512']], floor - R * 0.36, h);
  g.fillRect(-60, floor - R * 0.36, w + 120, h);
  g.strokeStyle = 'rgb(0 0 0 / 0.35)';
  g.lineWidth = 1.6 * s;
  g.beginPath();
  for (let i = -14; i <= 14; i++) {
    g.moveTo(cx + i * 26 * s, floor - R * 0.36);
    g.lineTo(cx + i * 150 * s, h + 40);
  }
  for (let i = 0; i < 9; i++) {
    const y = floor - R * 0.36 + (i / 8) ** 2 * (h - floor + R * 0.4);
    g.moveTo(-60, y);
    g.lineTo(w + 60, y);
  }
  g.stroke();
  // 1. El círculo se traza en el suelo
  const pulse = 0.5 + 0.5 * Math.sin(t * 20);
  glow(g, cx, floor, R * 1.3, gold > 0.4 ? '#ffd05a' : SPARK, (0.35 - 0.2 * gold) * seg(t, 0.2, 0.8) + 0.4 * hit(t, spark, 0.6));
  // 2. Rayos y pilares: los de atrás primero
  const posts: [number, number, number, number][] = [[-0.62, -0.2, 0.2, 0.86], [0.6, -0.21, 0.2, 0.8], [-0.24, -0.29, 0.18, 1.12], [0.26, -0.29, 0.18, 1.2], [-0.88, 0.05, 0.26, 0.62], [0.88, 0.06, 0.26, 0.56]];
  posts.forEach(([px, py, wide, tall], i) => {
    if (i === 4) circle(f, cx, floor, R, seg(t, 0.08, 0.8), t * 0.5, gold > 0.4 ? '#fffbe0' : '#eaf6ff', (2.6 + pulse) * s, 0.36, gold > 0.4 ? '#ffb03a' : SPARK);
    const at = spark + 0.12 + i * 0.07;
    const [x, y] = [cx + px * R, floor + py * R];
    pillar(f, x, y, wide * R, outBack(seg(t, at, at + 0.26)) * tall * R, seg(t, turn + i * 0.04, turn + 0.34 + i * 0.04), i + 2);
    debris(f, { x, y, t: t - at, n: 16, seed: 30 + i, colors: STONE, edge: '#1c140e', speed: 620 * s, life: 0.85, gravity: 1300 * s, size: 12 * s, angle: -Math.PI / 2, spread: 2 });
  });
  arcs(f, cx, floor, R * 0.92, 0.36, 7, hold(t, spark - 0.02, spark, turn - 0.1, turn + 0.15), R * 1.25);
  f.air({ kind: 'smoke', colors: DUST, density: 0.5, scale: 3, speed: 0.4, size: 0.5, alpha: 0.75 * hold(t, spark, spark + 0.2, turn, turn + 0.4) });
  // 3. La materia se vuelve oro
  const u = t - turn;
  if (u > 0) {
    ring(g, cx, floor, outExpo(seg(u, 0, 0.6)) * Math.hypot(w, h) * 0.7, 18 * s, '#fff0b0', 1 - seg(u, 0.05, 0.6), 0.36);
    speedLines(f, cx, floor - R * 0.6, '#fffbe0', 0.55 * hit(u, 0, 0.4), 0.34, 80, 3);
    const z = Math.min(w * 0.7, h * 0.4) * outBack(seg(u, 0.05, 0.36));
    glow(g, cx, h * 0.34, z * 0.8, '#e8962c', 0.45);
    layer(g, 0.88 * smooth(seg(u, 0.03, 0.12)), () => {
      g.fillStyle = '#2a1406';
      g.beginPath();
      g.arc(cx, h * 0.34, z * 0.62, 0, TAU);
      g.fill();
    });
    layer(g, 0.85, () => circle(f, cx, h * 0.34, z * 0.62, outCubic(seg(u, 0.05, 0.5)), -t * 0.9, '#fffbe0', 2.2 * s, 1, '#ffb03a'));
    core(f, cx, h * 0.34, z * 0.62, 1, '#ffe08a');
    sparks(f, { x: cx, y: floor - R * 0.4, t: u, n: 90, seed: 12, colors: ['#ffffff', ...GOLD], speed: 1500 * s, life: 1, gravity: 600 * s, size: 3.2 * s });
    debris(f, { x: cx, y: floor - R * 0.4, t: u, n: 40, seed: 14, colors: GOLD, edge: '#6a3c0c', speed: 1200 * s, life: 1.1, gravity: 900 * s, size: 11 * s });
  }
  drift(f, { n: 40, seed: 7, vx: 10, vy: -150, sway: 14, size: 1.3 * s }, gold > 0.4 ? ember('#fffbe0', '#ffc43a') : ember('#eaf6ff', SPARK));
  vignette(f, gold > 0.5 ? '#2a1204' : '#05040a', 0.75, 0.44);
  fill(f, '#eaf6ff', 0.7 * hit(t, spark, 0.2));
  fill(f, '#fff6d0', 0.8 * hit(t, turn, 0.24));
  g.restore();
  title(f, f.word, { y: h * 0.82, t: u - 0.26, size: 92, fill: ['#fffdf0', '#ffe08a', '#d9942c'], stroke: '#1e0f06', glow: '#ffc43a', tilt: -0.03 });
};

const start: Draw = (f) => {
  const { g, w, h, s, t, d } = f;
  const clap = 0.38;
  f.fade(smooth(seg(t, 0, 0.1)) * (1 - smooth(seg(t, d - 0.32, d))));
  g.save();
  shake(f, 11 * hit(t, clap, 0.45));
  const [cx, cy, R] = [w / 2, h * 0.42, Math.min(w * 0.44, h * 0.3)];
  fill(f, vertical(f, [[0, '#0c0a14'], [0.5, '#2c2430'], [1, '#120c0a']]));
  f.air({ kind: 'smoke', colors: DUST, density: 0.42, scale: 1.8, speed: 0.12, size: 1.3, alpha: 0.5 });
  // Dos medios círculos se juntan como palmas y encienden el sello
  const join = smooth(seg(t, 0.04, clap));
  for (const side of [-1, 1]) {
    g.save();
    g.translate(side * (1 - join) * w * 0.5, 0);
    g.beginPath();
    g.rect(side < 0 ? -w : cx, -h, side < 0 ? w + cx : w * 2, h * 3);
    g.clip();
    circle(f, cx, cy, R, 1, side * (1 - join) * 1.5 + Math.max(0, t - clap) * 0.7, t > clap ? '#eaf6ff' : '#c89a4a', 3 * s, 1, t > clap ? SPARK : '#7a4c18');
    g.restore();
  }
  const u = t - clap;
  if (u > 0) {
    f.air({ kind: 'rays', colors: ['#ffffff', '#6ab8ff', '#1c3a8a'], x: 0.5, y: cy / h, size: 1, scale: 7, speed: 0.8, density: 0.5, alpha: 0.5 * (1 - seg(u, 0.5, 1.1)), blend: 'lighter' });
    glow(g, cx, cy, R * 2, SPARK, 0.22 + 0.6 * hit(u, 0, 0.4));
    layer(g, 1 - smooth(seg(u, 0.45, 0.85)), () => {
      const step = Math.floor(t * 16);
      const r = rng(step);
      for (let i = 0; i < 7; i++) {
        const a = r() * TAU;
        bolt(g, cx + Math.cos(a) * R * 0.9, cy + Math.sin(a) * R * 0.9, cx + Math.cos(a) * h * 0.6, cy + Math.sin(a) * h * 0.6, step * 11 + i, 3.4 * s, SPARK, 1, 3);
      }
    });
    core(f, cx, cy, R * outBack(seg(u, 0, 0.24)), 1, '#eaf6ff');
    ring(g, cx, cy, outExpo(seg(u, 0, 0.5)) * h * 0.6, 14 * s, '#c8e8ff', 1 - seg(u, 0.05, 0.5));
    sparks(f, { x: cx, y: cy, t: u, n: 80, seed: 5, colors: ['#ffffff', SPARK, '#ffd05a'], speed: 1400 * s, life: 0.8, gravity: 500 * s, size: 3 * s });
  }
  vignette(f, '#05040a', 0.8, 0.44);
  fill(f, '#eaf6ff', 0.6 * hit(t, clap, 0.2));
  g.restore();
  title(f, f.word, { y: h * 0.76, t: u - 0.06, size: 88, fill: ['#fffdf0', '#ffe08a', '#d9942c'], stroke: '#1e0f06', glow: '#6ab8ff' });
};

const rest: Draw = (f) => {
  const { g, w, h, s, t, d } = f;
  const a = hold(t, 0, 0.08, 0.45, d);
  vignette(f, SPARK, 0.6 * a, 0.52);
  const step = Math.floor(t * 15);
  layer(g, a, () => {
    for (const x of [6 * s, w - 6 * s]) bolt(g, x, h * 0.06, x + (x < w / 2 ? 1 : -1) * 10 * s, h * 0.94, step + (x < w / 2 ? 0 : 50), 2.6 * s, SPARK, seg(t, 0, 0.12), 5);
  });
  badge(f, a, '#140b08', SPARK);
};
const view: Draw = (f) => {
  const { g, w, h, s, k, t } = f;
  layer(g, Math.sin(k * Math.PI), () => {
    const y = lerp(h * 0.12, h * 0.9, k);
    bolt(g, -10, y, w + 10, y + 30 * s, Math.floor(t * 20) + 3, 2.8 * s, SPARK, 1, 5);
    glow(g, w / 2, y, w * 0.5, SPARK, 0.35);
  });
};
const enter: Draw = (f) => {
  const { g, w, h, s, t, d } = f;
  const flash = 0.44;
  const u = t - flash;
  const R = Math.min(w, h) * 0.44;
  layer(g, 1 - smooth(seg(u, 0.05, d - flash)), () => {
    fill(f, '#0f0b10');
    glow(g, w / 2, h / 2, R * 2, SPARK, 0.5);
    circle(f, w / 2, h / 2, R * (1 + outExpo(seg(u, 0, 0.5)) * 1.6), seg(t, 0.02, 0.4), t * 1.4, '#eaf6ff', 3 * s);
    arcs(f, w / 2, h / 2, R, 1, 6, seg(t, 0.3, 0.42), R * 0.7);
    core(f, w / 2, h / 2, R * (1 + outExpo(seg(u, 0, 0.5)) * 0.25), smooth(seg(t, 0.26, 0.4)), '#eaf6ff');
  });
  sparks(f, { x: w / 2, y: h / 2, t: u, n: 90, seed: 5, colors: ['#ffffff', SPARK, '#ffd05a'], speed: 1500 * s, life: 0.6, size: 3 * s });
  fill(f, '#eaf6ff', 0.7 * hit(t, flash, 0.24));
};

export const scene: Scene = { live, veil: 0.45, set, climax, start, rest, view, enter, weight: 700 };
