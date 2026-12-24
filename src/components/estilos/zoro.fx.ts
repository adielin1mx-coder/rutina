import { badge, cached, crest, curtain, drift, fill, glow, layer, leaf, slash, sparks, speedLines, split, title, vertical, vignette } from '../fx/draw';
import { hit, hold, inCubic, lerp, outBack, outCubic, outExpo, rng, seg, shake, smooth, type Draw, type Frame, type Scene } from '../fx/frame';

const AURA: [string, string, string] = ['#dcffe0', '#2fbf6a', '#06301c'];
const LEAVES = ['#8fd47a', '#4e9c58', '#c4e08a', '#2f7044'];
/** Las tres empuñaduras: blanca, granate y morada. */
const HILTS = [['#f2efe6', '#c9a24a', '#cfd8dc'], ['#8a1c26', '#d9b45a', '#c8d2d6'], ['#4a2f72', '#b8b0a0', '#5a5f70']];
type G = CanvasRenderingContext2D;

/** Katana con la punta hacia arriba y el origen en la guarda. */
function katana(g: G, len: number, kind: number) {
  const [wrap, guard, steel] = HILTS[kind];
  const c = cached(`katana${kind}`, 160, 1200, (p) => {
    const edge = (y: number, d: number) => 80 + d + ((900 - y) / 900) ** 2 * 26;
    const blade = (l: number, r: number, color: string | CanvasGradient) => {
      p.fillStyle = color;
      p.beginPath();
      p.moveTo(edge(900, l), 900);
      for (let y = 900; y >= 40; y -= 20) p.lineTo(edge(y, l), y);
      p.lineTo(edge(0, 13), 4);
      for (let y = 60; y <= 900; y += 20) p.lineTo(edge(y, r), y);
      p.fill();
    };
    blade(-15, 15, '#0a120e');
    blade(-13, 13, steel);
    blade(-13, -5, '#4a565c');
    // Línea de temple ondulada
    p.fillStyle = '#ffffff';
    p.beginPath();
    p.moveTo(edge(900, 13), 900);
    for (let y = 900; y >= 40; y -= 8) p.lineTo(edge(y, 5 + Math.sin(y * 0.09) * 2.4 + Math.sin(y * 0.031) * 2), y);
    p.lineTo(edge(0, 13), 4);
    for (let y = 40; y <= 900; y += 20) p.lineTo(edge(y, 13), y);
    p.fill();
    p.fillStyle = guard;
    p.beginPath();
    p.ellipse(80, 912, 46, 13, 0, 0, 7);
    p.fill();
    p.strokeStyle = '#1a140a';
    p.lineWidth = 3;
    p.stroke();
    p.fillStyle = '#120f0d';
    p.fillRect(63, 922, 34, 260);
    p.fillStyle = wrap;
    for (let y = 926; y < 1170; y += 26) {
      for (const d of [1, -1]) {
        p.beginPath();
        p.moveTo(80 - 17 * d, y);
        p.lineTo(80 + 17 * d, y + 15);
        p.lineTo(80 + 17 * d, y + 25);
        p.lineTo(80 - 17 * d, y + 10);
        p.fill();
      }
    }
    p.fillStyle = guard;
    p.fillRect(60, 1178, 40, 16);
  });
  const k = len / 900;
  g.drawImage(c, -80 * k, -912 * k, 160 * k, 1200 * k);
}
/** Bosque de bambú con niebla. */
function bamboo(f: Frame, alpha: number, shift: number) {
  const { g, w, h, s } = f;
  layer(g, alpha, () => {
    for (const [seed, n, z, color, lit] of [[3, 13, 0.5, '#12402a', '#1f5c3c'], [8, 8, 1, '#0a2c1c', '#2f7a4c'], [5, 4, 1.8, '#04140c', '#174a2e']] as const) {
      const r = rng(seed);
      for (let i = 0; i < n * Math.max(1, w / 520); i++) {
        const x = ((((r() * (w + 120) + shift * z) % (w + 120)) + w + 120) % (w + 120)) - 60;
        const bw = 13 * z * s * lerp(0.7, 1.2, r());
        g.save();
        g.translate(x, 0);
        g.rotate((r() - 0.5) * 0.06);
        g.fillStyle = color;
        g.fillRect(0, -40, bw, h + 80);
        g.fillStyle = lit;
        g.fillRect(bw * 0.16, -40, bw * 0.2, h + 80);
        for (let y = r() * 80; y < h; y += lerp(70, 110, r()) * z * s) {
          g.fillStyle = '#04120a';
          g.fillRect(-bw * 0.1, y, bw * 1.2, 3 * z * s);
          g.fillStyle = lit;
          g.fillRect(-bw * 0.1, y + 3 * z * s, bw * 1.2, 1.4 * z * s);
        }
        g.restore();
      }
    }
  });
}
/** Tres cortes paralelos seguidos. */
function triple(f: Frame, cx: number, cy: number, len: number, angle: number, gap: number, t: number, width: number, step = 0.08) {
  for (let i = 0; i < 3; i++) {
    const [ox, oy] = [-Math.sin(angle) * (i - 1) * gap, Math.cos(angle) * (i - 1) * gap];
    const [dx, dy] = [(Math.cos(angle) * len) / 2, (Math.sin(angle) * len) / 2];
    const d = i % 2 ? -1 : 1;
    slash(f.g, { x0: cx + ox - dx * d, y0: cy + oy - dy * d, x1: cx + ox + dx * d, y1: cy + oy + dy * d, bend: -width * 1.2 * d, width, color: '#3ddc7a', core: '#f6fff4', k: seg(t, i * step, i * step + 0.5) });
  }
}

const live: Draw = (f) => {
  bamboo(f, 0.34, f.t * 1.6);
  f.air({ kind: 'smoke', colors: ['#bfe8c6', '#2c6a48', '#08241a'], density: 0.42, scale: 1.7, speed: 0.06, size: 1.2, alpha: 0.4 });
  drift(f, { n: 22, seed: 5, vx: -34, vy: 36, sway: 30, size: 2 * f.s, alpha: 0.75 }, leaf(LEAVES, 3.6));
};

const set: Draw = (f) => {
  const { g, w, s, t, x, y, d } = f;
  triple(f, x - w * 0.36, y, w * 1.5, -0.32, 44 * s, t, 9 * s);
  glow(g, x, y, 130 * s, '#3ddc7a', hit(t, 0.1, 0.35) * 0.9);
  for (let i = 0; i < 3; i++) sparks(f, { x, y: y + (i - 1) * 40 * s, t: t - 0.05 - i * 0.08, n: 14, seed: 4 + i, colors: ['#ffffff', '#8affb0'], speed: 900 * s, life: 0.36, angle: -0.32, spread: 0.7, size: 2 * s });
  drift(f, { n: 26, seed: 9, vx: 620, vy: -170, size: 2.6 * s, alpha: hold(t, 0.05, 0.15, 0.45, d) }, leaf(LEAVES, 3.6));
  f.air({ kind: 'smoke', colors: AURA, density: 0.45, scale: 3, speed: 0.8, size: 0.24, alpha: 0.5 * hold(t, 0, 0.2, 0.4, d) });
};

const climax: Draw = (f) => {
  const { g, w, h, s, t } = f;
  const [cx, cy, quiet, cut] = [w / 2, h * 0.42, 1.22, 1.52];
  f.fade(smooth(seg(t, 0, 0.14)) * (1 - smooth(seg(t, 2.6, 2.88))));
  const still = t > quiet && t < cut + 0.1;
  g.save();
  shake(f, 4 * hold(t, 0.4, 1, quiet - 0.05, quiet) + 13 * hit(t, cut + 0.26, 0.45));
  fill(f, vertical(f, [[0, '#04140d'], [0.45, '#17603e'], [0.75, '#0c3322'], [1, '#020a06']]));
  glow(g, cx, cy, h * 0.55, '#5af09a', 0.42);
  bamboo(f, 0.95, 0);
  f.air({ kind: 'smoke', colors: ['#c8f5d0', '#2f7a52', '#062418'], density: 0.5, scale: 1.8, speed: 0.1, size: 1.3, alpha: 0.6 });
  // 1. Los tres filos entran uno a uno y cargan el aura
  const charge = smooth(seg(t, 0.62, quiet));
  const gone = 1 - seg(t, cut, cut + 0.06);
  if (gone > 0) {
    const R = Math.min(w * 0.53, h * 0.36);
    f.air({ kind: 'swirl', colors: AURA, x: 0.5, y: cy / h, size: (R * 1.45) / h, scale: 3.4, speed: 2.6, density: 0.25 + 0.6 * charge, alpha: charge * gone, blend: 'lighter' });
    f.air({ kind: 'fire', colors: AURA, density: 0.35, scale: 4, speed: 1.6, size: 0.75, alpha: 0.75 * charge * gone });
    [[-0.86, -1], [0.86, 1], [0, 0]].forEach(([a, side], i) => {
      const k = outBack(seg(t, 0.1 + i * 0.17, 0.36 + i * 0.17));
      if (t < 0.1 + i * 0.17) return;
      layer(g, gone, () => {
        g.translate(cx - side * R * 0.46, cy + R * (side ? 0.62 : 0.72) + (1 - k) * h * 0.5);
        g.rotate(a * (0.6 + 0.4 * k));
        glow(g, 0, -R * 0.6, R * 0.7, '#5af09a', 0.5 * charge);
        katana(g, R * (side ? 1.45 : 1.5), i);
      });
      glow(g, cx + side * R * 0.7, cy - R * 0.35, 90 * s, '#ffffff', hit(t, 0.3 + i * 0.17, 0.22));
    });
    drift(f, { n: 60, seed: 5, vx: 30, vy: -380, size: 2.2 * s, alpha: charge * gone }, leaf(LEAVES, 3.6));
  }
  vignette(f, '#010805', 0.85, 0.42);
  // 2. Silencio: todo se apaga y solo queda una línea de luz
  if (still) {
    const dark = smooth(seg(t, quiet, quiet + 0.05));
    fill(f, '#010504', 0.93 * dark);
    const line = outExpo(seg(t, quiet + 0.05, cut));
    glow(g, cx, cy, w * 0.5 * line, '#5af09a', 0.5);
    g.fillStyle = '#f6fff4';
    g.fillRect(cx - w * 0.6 * line, h * 0.5 - 1.1 * s, w * 1.2 * line, 2.2 * s);
  }
  if (t >= cut + 0.1) {
    // Los filos, ya enfundada el aura, quedan cruzados detrás de las franjas
    const R = Math.min(w * 0.6, h * 0.36);
    glow(g, cx, cy, R * 1.3, '#5af09a', 0.5);
    [[-0.86, -1], [0.86, 1], [0, 0]].forEach(([a, side], i) =>
      layer(g, smooth(seg(t, cut + 0.1, cut + 0.2)), () => {
        g.translate(cx - side * R * 0.46, cy + R * (side ? 0.62 : 0.72));
        g.rotate(a);
        katana(g, R * 1.5, i);
      }),
    );
  }
  g.restore();
  // 3. Tres cortes; la pantalla tarda en enterarse y se separa en franjas
  if (t > cut) {
    const u = t - cut;
    const [a, gap] = [-0.34, h * 0.17];
    split(f, a, (outExpo(seg(u, 0.26, 0.6)) * 30 + Math.max(0, u - 0.26) * 8) * s, '#eafff0', [-gap, 0, gap]);
    triple(f, cx, h / 2, Math.hypot(w, h) * 1.25, a, gap, u, 26 * s, 0.07);
    speedLines(f, cx, h / 2, '#d8ffe4', 0.5 * hit(u, 0.24, 0.4), 0.3, 80, 3);
    fill(f, '#eafff0', 0.6 * hit(u, 0.25, 0.16));
    for (let i = 0; i < 3; i++) sparks(f, { x: cx, y: h / 2 + (i - 1) * gap, t: u - i * 0.07, n: 46, seed: 14 + i, colors: ['#ffffff', '#7dffab'], speed: 1700 * s, life: 0.6, angle: a + (i % 2 ? Math.PI : 0), spread: 0.8, size: 2.8 * s });
    drift(f, { n: 60, seed: 11, vx: 260, vy: -60, sway: 20, size: 2.8 * s, alpha: smooth(seg(u, 0.2, 0.4)) }, leaf(LEAVES, 3.6));
  }
  title(f, f.word, { y: h * 0.77, t: t - cut - 0.36, size: 88, fill: ['#ffffff', '#c8ffd4', '#1fa65a'], stroke: '#03120a', glow: '#3ddc7a', tilt: -0.06 });
};

const start: Draw = (f) => {
  const { g, w, h, s, t, d } = f;
  const cut = 0.46;
  f.fade(smooth(seg(t, 0, 0.1)) * (1 - smooth(seg(t, d - 0.34, d))));
  g.save();
  shake(f, 8 * hit(t, cut, 0.35));
  fill(f, vertical(f, [[0, '#04140d'], [0.5, '#1b6a45'], [1, '#04140d']]));
  glow(g, w / 2, h * 0.4, h * 0.45, '#5af09a', 0.45);
  bamboo(f, 0.95, t * 60);
  f.air({ kind: 'smoke', colors: ['#c8f5d0', '#2f7a52', '#062418'], density: 0.55, scale: 1.8, speed: 0.2, size: 1.2, alpha: 0.7 });
  // Desenvainar: la hoja sale de la vaina en diagonal
  const draw = smooth(seg(t, 0.08, cut));
  const L = Math.min(w * 0.7, h * 0.62);
  g.save();
  g.translate(w / 2, h * 0.4);
  g.rotate(1.12);
  g.translate(0, L * 0.4);
  g.scale(1.9, 1);
  katana(g, L, 0);
  g.restore();
  g.save();
  g.translate(w / 2, h * 0.4);
  g.rotate(1.12);
  // La vaina se desliza por la hoja y sale de cuadro
  g.translate(0, L * 0.4 - draw * L * 1.7);
  g.fillStyle = '#f4f1e8';
  g.strokeStyle = '#0a120e';
  g.lineWidth = L * 0.008;
  g.beginPath();
  g.roundRect(-L * 0.05, -L * 1.06, L * 0.13, L * 1.05, L * 0.04);
  g.fill();
  g.stroke();
  g.fillStyle = '#d8a83a';
  g.fillRect(-L * 0.05, -L * 0.09, L * 0.13, L * 0.05);
  g.restore();
  const along = L * lerp(-0.4, 0.55, draw); // el brillo recorre la hoja
  glow(g, w / 2 + Math.sin(1.12) * along, h * 0.4 - Math.cos(1.12) * along, 70 * s, '#ffffff', 0.9 * (1 - seg(t, cut, cut + 0.2)));
  vignette(f, '#010805', 0.8, 0.42);
  g.restore();
  triple(f, w / 2, h * 0.5, Math.hypot(w, h) * 1.2, -0.36, h * 0.13, t - cut, 18 * s, 0.06);
  drift(f, { n: 46, seed: 5, vx: 240, vy: -50, sway: 24, size: 2.6 * s }, leaf(LEAVES, 3.6));
  title(f, f.word, { y: h * 0.7, t: t - cut - 0.1, size: 82, fill: ['#ffffff', '#c8ffd4', '#1fa65a'], stroke: '#03120a', glow: '#3ddc7a' });
};

const rest: Draw = (f) => {
  const { w, s, t, d, g } = f;
  const a = hold(t, 0, 0.08, 0.45, d);
  vignette(f, '#2fbf6a', 0.75 * a, 0.5);
  for (let i = 0; i < 3; i++) slash(g, { x0: -30, y0: (30 + i * 16) * s, x1: w + 30, y1: (14 + i * 16) * s, width: 4 * s, color: '#3ddc7a', k: seg(t, i * 0.08, i * 0.08 + 0.5) });
  badge(f, a, '#03120a', '#3ddc7a');
  drift(f, { n: 30, seed: 3, vx: 300, vy: 70, size: 2.4 * s, alpha: a }, leaf(LEAVES, 3.6));
};
const view: Draw = (f) => {
  const { g, w, h, s, k } = f;
  slash(g, { x0: w + 40, y0: h * 0.3, x1: -40, y1: h * 0.62, width: 8 * s, bend: 20 * s, color: '#3ddc7a', k: k * 0.98 });
  drift(f, { n: 34, seed: 8, vx: -900, vy: 260, size: 2.6 * s, alpha: Math.sin(k * Math.PI) }, leaf(LEAVES, 3.6));
};
const enter: Draw = (f) => {
  const { g, w, h, s, t } = f;
  const cut = 0.36;
  curtain(f, -0.34, inCubic(seg(t, cut + 0.12, 0.98)), () => {
    fill(f, vertical(f, [[0, '#04140d'], [0.5, '#1b6a45'], [1, '#04140d']]));
    bamboo(f, 0.9, 0);
    glow(g, w / 2, h / 2, 300 * s, '#5af09a', 0.5);
    crest(f, w / 2, h / 2, Math.min(w, h) * 0.76 * lerp(1.25, 1, outExpo(seg(t, 0, 0.25))), outCubic(seg(t, 0, 0.1)), '#d8ffe4');
  });
  triple(f, w / 2, h / 2, Math.hypot(w, h) * 1.2, -0.34, h * 0.12, t - cut, 17 * s, 0.06);
  drift(f, { n: 50, seed: 11, vx: 420, vy: -120, size: 2.8 * s, alpha: hold(t, 0.3, 0.45, 0.8, 1.04) }, leaf(LEAVES, 3.6));
};

export const scene: Scene = { live, veil: 0.5, set, climax, start, rest, view, enter };
