import { cached, crest, debris, drift, fill, glow, layer, ring, sparks, speedLines, title, vertical } from '../fx/draw';
import { hit, hold, inCubic, lerp, outBack, outCubic, outExpo, rng, seg, shake, smooth, type Draw, type Frame, type Scene } from '../fx/frame';
import { ship, wave, type ShipColors } from '../fx/sea';

const SEA: [string, string, string] = ['#ffffff', '#4fa8d8', '#1c5a9c'];
const CLOUD: [string, string, string] = ['#ffffff', '#f2f8fd', '#b8d2e8'];
const SHIP: ShipColors = { hull: ['#f4f8fb', '#8fa8c0'], trim: '#d9a72e', sail: ['#ffffff', '#c4d8ea'], line: '#17365c' };
const GOLD = ['#fff3c0', '#f0c04a', '#b8801c'];
const TAU = Math.PI * 2;
type G = CanvasRenderingContext2D;

/** Gaviota que planea. */
const gull = (g: G, _i: number, turn: number) => {
  const flap = Math.sin(turn * 3) * 3.4;
  g.fillStyle = '#ffffff';
  g.strokeStyle = '#2a5a8c';
  g.lineWidth = 0.5;
  g.beginPath();
  g.moveTo(-12, -flap - 1);
  g.quadraticCurveTo(-6, -5 - flap * 0.4, 0, 0);
  g.quadraticCurveTo(6, -5 - flap * 0.4, 12, -flap - 1);
  g.quadraticCurveTo(6, -2 - flap * 0.2, 1.4, 2.4);
  g.lineTo(-1.4, 2.4);
  g.quadraticCurveTo(-6, -2 - flap * 0.2, -12, -flap - 1);
  g.fill();
  g.stroke();
};
/** Sello dorado con cinta, cuerda y laureles. */
function seal(f: Frame, x: number, y: number, r: number, turn = 0) {
  const c = cached(`sello-${f.emblem ? 1 : 0}`, 720, 860, (g) => {
    const metal = (a: number, b: number) => {
      const l = g.createLinearGradient(360 - a, 340 - a, 360 + b, 340 + b);
      [[0, '#fff6cc'], [0.3, '#f0c04a'], [0.5, '#a86e14'], [0.7, '#ffe48a'], [1, '#b8801c']].forEach(([k, v]) => l.addColorStop(k as number, v as string));
      return l;
    };
    for (const d of [-1, 1]) {
      g.fillStyle = d < 0 ? '#1f5fa8' : '#17497f';
      g.beginPath();
      g.moveTo(360 + d * 40, 520);
      g.lineTo(360 + d * 190, 560);
      g.lineTo(360 + d * 176, 850);
      g.lineTo(360 + d * 108, 786);
      g.lineTo(360 + d * 30, 838);
      g.fill();
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.moveTo(360 + d * 96, 540);
      g.lineTo(360 + d * 122, 546);
      g.lineTo(360 + d * 116, 792);
      g.lineTo(360 + d * 90, 800);
      g.fill();
    }
    g.fillStyle = '#7a4c0c';
    g.beginPath();
    for (let i = 0; i <= 96; i++) {
      const l = i % 2 ? 324 : 350;
      g.lineTo(360 + Math.cos((i / 96) * TAU) * l, 344 + Math.sin((i / 96) * TAU) * l);
    }
    g.fill();
    g.fillStyle = metal(260, 260);
    g.beginPath();
    for (let i = 0; i <= 96; i++) {
      const l = i % 2 ? 316 : 340;
      g.lineTo(360 + Math.cos((i / 96) * TAU) * l, 340 + Math.sin((i / 96) * TAU) * l);
    }
    g.fill();
    g.fillStyle = '#17497f';
    g.beginPath();
    g.arc(360, 340, 282, 0, TAU);
    g.fill();
    // Cuerda
    for (let i = 0; i < 64; i++) {
      g.save();
      g.translate(360 + Math.cos((i / 64) * TAU) * 282, 340 + Math.sin((i / 64) * TAU) * 282);
      g.rotate((i / 64) * TAU + 0.9);
      g.fillStyle = i % 2 ? '#fff0b0' : '#d9a02c';
      g.beginPath();
      g.ellipse(0, 0, 20, 9, 0, 0, TAU);
      g.fill();
      g.restore();
    }
    // Laureles
    for (const d of [-1, 1]) for (let i = 0; i < 9; i++) {
      const a = Math.PI / 2 - d * (0.35 + i * 0.24);
      g.save();
      g.translate(360 + Math.cos(a) * 226, 340 + Math.sin(a) * 226);
      g.rotate(a - d * 1.1);
      g.fillStyle = i % 2 ? '#ffe48a' : '#e8b43a';
      g.beginPath();
      g.moveTo(-28, 0);
      g.quadraticCurveTo(0, -19, 30, 0);
      g.quadraticCurveTo(0, 19, -28, 0);
      g.fill();
      g.restore();
    }
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.arc(360, 340, 178, 0, TAU);
    g.fill();
    if (f.emblem) g.drawImage(f.emblem, 200, 180, 320, 320);
  });
  const { g } = f;
  g.save();
  g.translate(x, y);
  g.rotate(turn);
  g.shadowColor = 'rgb(10 40 80 / 0.45)';
  g.shadowBlur = 30 * f.s;
  g.shadowOffsetY = 12 * f.s;
  g.drawImage(c, -r * 1.05, -r * 0.99, r * 2.1, r * 2.508);
  g.restore();
}
const sky = (f: Frame) => {
  fill(f, vertical(f, [[0, '#2f86cc'], [0.38, '#8fcaf0'], [0.62, '#e8f6ff'], [1, '#4fa8d8']]));
  f.air({ kind: 'rays', colors: ['#ffffff', '#fff4cc', '#8fcaf0'], x: 0.8, y: -0.05, size: 1.25, scale: 5, speed: 0.15, density: 0.5, alpha: 0.45, blend: 'lighter' });
  f.air({ kind: 'smoke', colors: CLOUD, density: 0.5, scale: 2.1, speed: 0.05, size: -1.05, x: 0.5, y: 0.42, alpha: 0.95 });
};
const spray = (f: Frame, x: number, y: number, t: number, n: number, speed: number, seed: number) =>
  debris(f, { x, y, t, n, seed, colors: ['#ffffff', '#d4ecfa', '#7cc0e6'], drops: true, speed: speed * f.s, life: 1, gravity: 1500 * f.s, size: 13 * f.s, angle: -Math.PI / 2, spread: 2.4 });

const live: Draw = (f) => {
  const { w, h, s, t } = f;
  f.air({ kind: 'smoke', colors: ['#ffffff', '#ffffff', '#cfe4f4'], density: 0.42, scale: 1.9, speed: 0.04, size: -1.1, x: 0.7, y: 0.16, alpha: 0.75 });
  drift(f, { n: 4, seed: 9, vx: 22, vy: -3, sway: 30, size: 1.25 * s, alpha: 0.7 }, gull);
  ship(f, 'marina', w * (0.8 + 0.04 * Math.sin(t * 0.1)), h * 0.9 + Math.sin(t * 0.8) * 3 * s, 104 * s, Math.sin(t * 0.8) * 0.04, SHIP, f.emblem, 0.42);
  f.air({ kind: 'water', colors: SEA, density: 0.4, scale: 6, speed: 0.5, size: 0.115, alpha: 0.6 });
  f.air({ kind: 'water', colors: SEA, density: 0.5, scale: 4, speed: 0.7, size: 0.06, seed: 3, alpha: 0.7 });
};

const set: Draw = (f) => {
  const { g, w, h, s, t, x, y, d } = f;
  // Ola que barre por abajo mientras el sello cae sobre el ✓
  const a = hold(t, 0, 0.18, 0.36, d);
  f.air({ kind: 'water', colors: SEA, density: 0.85, scale: 5, speed: 2.2, size: 0.17 * a + 0.001, alpha: a });
  spray(f, lerp(0, w, seg(t, 0, 0.4)), h * (1 - 0.15 * a), t, 20, 700, 6);
  const at = 0.12;
  const z = lerp(2.4, 1, inCubic(seg(t, 0, at)));
  layer(g, seg(t, 0, 0.06) * (1 - smooth(seg(t, 0.46, d - 0.05))), () => seal(f, x - 6 * s, y, 42 * s * z, lerp(-0.5, -0.12, seg(t, 0, at))));
  const u = t - at;
  if (u < 0) return;
  ring(g, x, y, outCubic(seg(u, 0, 0.36)) * 165 * s, 5 * s, '#e0a52c', 1 - seg(u, 0.05, 0.36));
  sparks(f, { x, y, t: u, n: 26, seed: 3, colors: ['#e0a52c', '#2f86cc', '#ffffff'], speed: 800 * s, life: 0.42, size: 3 * s });
};

const climax: Draw = (f) => {
  const { g, w, h, s, t } = f;
  const [cx, boom, crash, stamp] = [w / 2, 0.34, 1.34, 1.78];
  f.fade(smooth(seg(t, 0, 0.14)) * (1 - smooth(seg(t, 2.6, 2.88))));
  g.save();
  let kick = 0;
  for (let i = 0; i < 5; i++) kick += 7 * hit(t, boom + i * 0.11, 0.2);
  shake(f, kick + 13 * hit(t, crash, 0.45) + 13 * hit(t, stamp, 0.4));
  sky(f);
  drift(f, { n: 7, seed: 9, vx: 90, vy: -20, sway: 30, size: 2 * s }, gull);
  const sea = h * 0.68;
  f.air({ kind: 'water', colors: SEA, density: 1, scale: 6, speed: 0.8, size: 0.36, seed: 2 });
  // 1. Tres navíos y salva escalonada
  const S = Math.min(w * 0.9, h * 0.56);
  const come = outCubic(seg(t, 0, 0.9));
  for (const [dx, dy, z] of [[-0.36, -0.03, 0.52], [0.38, -0.03, 0.52], [0, 0.035, 1]]) {
    const [x, y] = [cx + dx * Math.max(w, S) + (1 - come) * w * 0.4 * (dx || 0.3), sea + dy * h];
    ship(f, 'marina', x, y, S * z, 0.03 * Math.sin(t * 2.4 + dx * 5), SHIP, f.emblem);
    for (let i = 0; i < 5; i++) {
      const u = t - boom - i * 0.11 - (z < 1 ? 0.05 : 0);
      const [mx, my] = [x - S * z * 0.2 + i * S * z * 0.095, y - S * z * 0.07];
      glow(g, mx, my, 110 * s * z, '#ffc45a', hit(u, 0, 0.22), 'source-over');
      glow(g, mx, my, 50 * s * z, '#ffffff', hit(u, 0, 0.16), 'source-over');
      sparks(f, { x: mx, y: my, t: u, n: 12, seed: i + 4, colors: ['#ff9a2c', '#ffe08a'], speed: 800 * s * z, life: 0.36, angle: 1.4, spread: 1, size: 3 * s });
    }
  }
  f.air({ kind: 'smoke', colors: ['#ffffff', '#dfe8f0', '#7a94ac'], density: 0.42, scale: 3.4, speed: 0.4, size: -lerp(0.1, 0.34, outCubic(seg(t, boom, 1.3))), x: 0.5, y: 0.74, alpha: 0.9 * hold(t, boom, boom + 0.2, 1.1, 1.4) });
  // 2. La gran ola
  const up = outCubic(seg(t, 0.74, crash - 0.06));
  const fall = inCubic(seg(t, crash - 0.08, crash + 0.3));
  const H = Math.min(h * 0.74, w * 1.7);
  if (up > 0 && fall < 1) wave(f, cx - w * 0.1 + fall * w * 0.25, h * 0.92 + (1 - up) * H * 1.2 + fall * H * 0.8, Math.max(w * 1.05, H * 0.8), H, 1, ['#ffffff', '#5fb4e0', '#1c5a9c'], '#123a68');
  const u = t - crash;
  if (u > -0.1) {
    const k = smooth(seg(u, -0.1, 0.1));
    fill(f, vertical(f, [[0, '#eaf6ff'], [0.5, '#a8d6f2'], [1, '#2f7fbe']]), k);
    f.air({ kind: 'rays', colors: ['#ffffff', '#fff0b8', '#8fcaf0'], x: 0.5, y: 0.4, size: 1, scale: 6, speed: 0.3, density: 0.6, alpha: 0.7 * k });
    f.air({ kind: 'smoke', colors: ['#ffffff', '#dff0fa', '#8fc4e4'], density: 0.6, scale: 2.4, speed: 0.6, size: lerp(1.6, 0.55, seg(u, 0, 0.6)), alpha: k });
    f.air({ kind: 'water', colors: SEA, density: 1, scale: 4, speed: 1.3, size: lerp(0.7, 0.2, outCubic(seg(u, 0, 0.5))), alpha: k, seed: 4 });
    for (const x of [0.2, 0.8]) spray(f, w * x, h * 0.75, u, 40, 1500, 11 + x * 10);
  }
  // 3. El sello de honor
  const v = t - stamp;
  if (v > -0.14) {
    const R = Math.min(w * 0.36, h * 0.23);
    layer(g, seg(v, -0.14, -0.06), () => seal(f, cx, h * 0.38, R * lerp(2.6, 1, inCubic(seg(v, -0.14, 0))) * (1 + 0.04 * Math.sin(seg(v, 0, 0.3) * Math.PI)), lerp(-0.4, 0, seg(v, -0.14, 0))));
    if (v > 0) {
      // Destello que cruza el metal
      layer(g, 0.75, () => {
        g.beginPath();
        g.arc(cx, h * 0.38, R * 0.96, 0, TAU);
        g.clip();
        g.translate(lerp(cx - R * 2, cx + R * 2, seg(v, 0.25, 0.75)), h * 0.38);
        g.rotate(0.5);
        g.fillStyle = 'rgb(255 255 255 / 0.75)';
        g.fillRect(-R * 0.14, -R * 2, R * 0.28, R * 4);
      });
      ring(g, cx, h * 0.38, outExpo(seg(v, 0, 0.5)) * Math.hypot(w, h) * 0.55, 13 * s, '#fff0b0', 1 - seg(v, 0.05, 0.5));
      speedLines(f, cx, h * 0.38, '#17497f', 0.5 * hit(v, 0, 0.4), 0.36, 80, 3);
      // Confeti dorado
      const r = rng(5);
      for (let i = 0; i < 80 * f.q; i++) {
        const [a, sp, z] = [r() * TAU, lerp(300, 1300, r()) * s, lerp(4, 9, r()) * s];
        const k = (1 - Math.exp(-2.2 * v)) / 2.2;
        g.save();
        g.translate(cx + Math.cos(a) * sp * k, h * 0.38 + Math.sin(a) * sp * k + 260 * s * v * v);
        g.rotate(v * 7 + i);
        g.scale(1, Math.cos(v * 9 + i));
        g.fillStyle = i % 4 ? GOLD[i % 3] : '#1f5fa8';
        g.fillRect(-z, -z * 0.5, z * 2, z);
        g.restore();
      }
    }
  }
  g.restore();
  title(f, f.word, { y: h * 0.77, t: v - 0.1, size: 76, fill: ['#ffffff', '#ffe9a8', '#e0a52c'], stroke: '#123a68' });
};

const start: Draw = (f) => {
  const { g, w, h, s, t, d } = f;
  f.fade(smooth(seg(t, 0, 0.1)) * (1 - smooth(seg(t, d - 0.32, d))));
  const boom = 0.4;
  g.save();
  shake(f, 9 * hit(t, boom, 0.4));
  sky(f);
  drift(f, { n: 7, seed: 9, vx: 120, vy: -30, sway: 30, size: 2 * s }, gull);
  f.air({ kind: 'water', colors: SEA, density: 1, scale: 6, speed: 0.9, size: 0.4, seed: 2 });
  // El navío viene de frente por la izquierda y rompe el agua
  const k = outCubic(seg(t, 0, boom + 0.2));
  const S = Math.min(w * 1.15, h * 0.72);
  ship(f, 'marina', w * lerp(-0.4, 0.5, k), h * 0.68, S * lerp(0.8, 1, k), lerp(-0.14, 0.02, k) + 0.02 * Math.sin(t * 4), SHIP, f.emblem);
  spray(f, w * 0.78, h * 0.7, t - boom + 0.1, 44, 1200, 9);
  f.air({ kind: 'smoke', colors: ['#ffffff', '#e8f4fb', '#9cc8e4'], density: 0.6, scale: 3, speed: 0.6, size: 0.34, alpha: 0.8 * hold(t, boom - 0.1, boom + 0.05, boom + 0.2, 1.1) });
  f.air({ kind: 'water', colors: SEA, density: 1, scale: 4, speed: 1.3, size: 0.27, seed: 5 });
  g.restore();
  title(f, f.word, { y: h * 0.84, t: t - boom, size: 74, fill: ['#ffffff', '#ffe9a8', '#e0a52c'], stroke: '#123a68' });
};

const rest: Draw = (f) => {
  const { w, h, s, t, d } = f;
  const a = hold(t, 0, 0.1, 0.45, d);
  f.air({ kind: 'water', colors: SEA, density: 0.85, scale: 5, speed: 1.8, size: 0.15 * a + 0.001, alpha: a });
  spray(f, w * 0.12, h * 0.9, t - 0.06, 14, 760, 4);
  spray(f, w * 0.88, h * 0.9, t - 0.06, 14, 760, 7);
  layer(f.g, a, () => seal(f, w / 2, 25 * s, 21 * s * outBack(seg(t, 0, 0.22)), Math.sin(t * 12) * 0.1 * (1 - seg(t, 0, 0.7))));
};
const view: Draw = (f) => {
  f.air({ kind: 'water', colors: SEA, density: 0.55, scale: 4.5, speed: 3, size: Math.sin(f.k * Math.PI) * 0.5, alpha: 0.75, t: f.t + 2 });
};
const enter: Draw = (f) => {
  const { w, h, t, d } = f;
  // Las nubes se cierran, aparece el emblema y se abren
  const a = hold(t, 0, 0.18, 0.5, d);
  fill(f, vertical(f, [[0, '#8fcaf0'], [0.6, '#eaf6ff'], [1, '#4fa8d8']]), a);
  f.air({ kind: 'rays', colors: ['#ffffff', '#fff4cc', '#8fcaf0'], x: 0.5, y: 0.44, size: 1, scale: 6, speed: 0.4, density: 0.6, alpha: 0.8 * a });
  f.air({ kind: 'smoke', colors: CLOUD, density: 0.6, scale: 2.2, speed: 0.3, size: 0.8, alpha: a });
  crest(f, w / 2, h * 0.44, Math.min(w, h) * 0.74 * outBack(seg(t, 0.06, 0.32)), a, '#ffffff');
  drift(f, { n: 10, seed: 9, vx: 420, vy: -80, sway: 20, size: 2.4 * f.s, alpha: a }, gull);
};

export const scene: Scene = { live, veil: 0, set, climax, start, rest, view, enter, weight: 800 };
