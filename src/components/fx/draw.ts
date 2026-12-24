import { clamp, lerp, outBack, outCubic, rng, seg, type Frame } from './frame';

/* Herramientas de dibujo que comparten las escenas. Todas reciben el cuadro y no guardan estado. */

type G = CanvasRenderingContext2D;
const TAU = Math.PI * 2;

/** Dibuja dentro de save/restore con opacidad y mezcla. */
export function layer(g: G, alpha: number, fn: () => void, blend?: GlobalCompositeOperation) {
  if (alpha <= 0.004) return;
  g.save();
  g.globalAlpha *= Math.min(1, alpha);
  if (blend) g.globalCompositeOperation = blend;
  fn();
  g.restore();
}
export function fill(f: Frame, color: string | CanvasGradient, alpha = 1, blend?: GlobalCompositeOperation) {
  layer(f.g, alpha, () => {
    f.g.fillStyle = color;
    f.g.fillRect(-60, -60, f.w + 120, f.h + 120);
  }, blend);
}
/** Degradado vertical: [posición, color]. */
export function vertical(f: Frame, stops: [number, string][], y0 = 0, y1 = f.h) {
  const l = f.g.createLinearGradient(0, y0, 0, y1);
  stops.forEach(([k, c]) => l.addColorStop(k, c));
  return l;
}

/* ---------- Lienzos guardados ---------- */
const cache = new Map<string, HTMLCanvasElement>();
/** Dibuja algo caro una sola vez. Se guardan pocos; el más viejo se suelta. */
export function cached(key: string, w: number, h: number, paint: (g: G, w: number, h: number) => void) {
  const id = `${key}:${Math.round(w)}x${Math.round(h)}`;
  let c = cache.get(id);
  if (!c) {
    c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    paint(c.getContext('2d')!, c.width, c.height);
    cache.set(id, c);
    if (cache.size > 28) cache.delete(cache.keys().next().value!);
  }
  return c;
}
/** Copia de una imagen teñida de un color plano: siluetas. */
export const tinted = (key: string, img: HTMLImageElement, color: string) =>
  cached(`${key}-${color}`, img.naturalWidth || 1, img.naturalHeight || 1, (g, w, h) => {
    g.drawImage(img, 0, 0, w, h);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = color;
    g.fillRect(0, 0, w, h);
  });

/* ---------- Luz ---------- */
/** Resplandor suave. */
export function glow(g: G, x: number, y: number, r: number, color: string, alpha = 1, blend: GlobalCompositeOperation = 'lighter') {
  if (alpha <= 0.004 || r <= 0) return;
  const sprite = cached(`glow-${color}`, 128, 128, (c) => {
    const l = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    l.addColorStop(0, color);
    l.addColorStop(0.35, `color-mix(in srgb, ${color} 45%, transparent)`);
    l.addColorStop(1, 'transparent');
    c.fillStyle = l;
    c.fillRect(0, 0, 128, 128);
  });
  layer(g, alpha, () => g.drawImage(sprite, x - r, y - r, r * 2, r * 2), blend);
}
/** Oscurece o tiñe los bordes. */
export function vignette(f: Frame, color: string, alpha: number, inner = 0.45) {
  layer(f.g, alpha, () => {
    const l = f.g.createRadialGradient(f.w / 2, f.h / 2, Math.min(f.w, f.h) * inner, f.w / 2, f.h / 2, Math.hypot(f.w, f.h) * 0.56);
    l.addColorStop(0, 'transparent');
    l.addColorStop(1, color);
    f.g.fillStyle = l;
    f.g.fillRect(-60, -60, f.w + 120, f.h + 120);
  });
}

/* ---------- Trazos ---------- */
export interface SlashOptions {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  /** Cuánto se curva, en px. */
  bend?: number;
  width: number;
  color: string;
  core?: string;
  /** Avance de 0 a 1: la punta corre, la cola la alcanza. */
  k: number;
  /** Parte del trazo que queda visible detrás de la punta. */
  trail?: number;
}
/** Corte de espada: hoja afilada con filo blanco y halo de color. */
export function slash(g: G, o: SlashOptions) {
  if (o.k <= 0 || o.k >= 1) return;
  const head = outCubic(clamp(o.k * 1.9));
  const tail = clamp((o.k - 0.32) / 0.68) ** 1.6;
  const from = Math.max(tail, head - (o.trail ?? 1));
  const [dx, dy] = [o.x1 - o.x0, o.y1 - o.y0];
  const len = Math.hypot(dx, dy) || 1;
  const [nx, ny] = [-dy / len, dx / len];
  const at = (u: number) => {
    const b = 4 * u * (1 - u) * (o.bend ?? 0);
    return [o.x0 + dx * u + nx * b, o.y0 + dy * u + ny * b];
  };
  const blade = (w: number) => {
    const N = 26;
    const up: number[][] = [];
    const down: number[][] = [];
    for (let i = 0; i <= N; i++) {
      const v = i / N;
      const [x, y] = at(lerp(from, head, v));
      const e = v ** 0.8 * (1 - v ** 7) * w * (1 - tail * 0.7);
      up.push([x + nx * e, y + ny * e]);
      down.push([x - nx * e * 0.35, y - ny * e * 0.35]);
    }
    g.beginPath();
    up.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    down.reverse().forEach(([x, y]) => g.lineTo(x, y));
    g.closePath();
    g.fill();
  };
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.fillStyle = o.color;
  for (const [w, a] of [[2.6, 0.12], [1.7, 0.22], [1.1, 0.75]]) {
    g.globalAlpha = a * (1 - tail ** 3);
    blade(o.width * w);
  }
  g.globalCompositeOperation = 'source-over';
  g.globalAlpha = 1 - tail ** 3;
  g.fillStyle = o.core ?? '#ffffff';
  blade(o.width * 0.5);
  g.restore();
}

/** Rayo con ramas. `k` lo hace crecer; se apaga desde afuera con `layer`. */
export function bolt(g: G, x0: number, y0: number, x1: number, y1: number, seed: number, width: number, color: string, k = 1, branches = 3) {
  const r = rng(seed);
  let pts: number[][] = [[x0, y0], [x1, y1]];
  let off = Math.hypot(x1 - x0, y1 - y0) * 0.16;
  for (let i = 0; i < 5; i++) {
    pts = pts.flatMap((p, j) => {
      const n = pts[j + 1];
      return n ? [p, [(p[0] + n[0]) / 2 + (r() - 0.5) * off, (p[1] + n[1]) / 2 + (r() - 0.5) * off]] : [p];
    });
    off *= 0.52;
  }
  const shown = pts.slice(0, Math.max(2, Math.ceil(pts.length * k)));
  g.save();
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.beginPath();
  shown.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.globalCompositeOperation = 'lighter';
  g.strokeStyle = color;
  const a = g.globalAlpha;
  for (const [w, o] of [[7, 0.1], [3.4, 0.22], [1.5, 0.85]]) {
    g.globalAlpha = a * o;
    g.lineWidth = width * w;
    g.stroke();
  }
  g.globalAlpha = a;
  g.strokeStyle = '#ffffff';
  g.lineWidth = width * 0.62;
  g.stroke();
  g.restore();
  for (let i = 0; i < branches; i++) {
    const at = Math.floor(lerp(0.2, 0.85, r()) * pts.length);
    if (at >= shown.length) continue;
    const len = Math.hypot(x1 - x0, y1 - y0) * lerp(0.16, 0.38, r());
    const dir = Math.atan2(y1 - y0, x1 - x0) + (r() - 0.5) * 1.9;
    bolt(g, pts[at][0], pts[at][1], pts[at][0] + Math.cos(dir) * len, pts[at][1] + Math.sin(dir) * len, seed * 7 + i, width * 0.5, color, 1, 0);
  }
}

/** Onda de choque. `flat` la acuesta como un anillo en el suelo. */
export function ring(g: G, x: number, y: number, r: number, width: number, color: string, alpha: number, flat = 1) {
  layer(g, alpha, () => {
    g.translate(x, y);
    g.scale(1, flat);
    g.strokeStyle = color;
    for (const [w, a] of [[3, 0.18], [1, 0.9]]) {
      g.globalAlpha = alpha * a;
      g.lineWidth = Math.max(0.1, width * w);
      g.beginPath();
      g.arc(0, 0, Math.max(0, r), 0, TAU);
      g.stroke();
    }
  }, 'lighter');
}

/** Líneas de velocidad de manga: cuñas que apuntan al centro. */
export function speedLines(f: Frame, x: number, y: number, color: string, alpha: number, inner = 0.34, n = 70, seed = 1) {
  layer(f.g, alpha, () => {
    const r = rng(seed + Math.floor(f.t * 14));
    const far = Math.hypot(f.w, f.h);
    f.g.fillStyle = color;
    f.g.beginPath();
    for (let i = 0; i < n; i++) {
      const a = r() * TAU;
      const d = far * (inner + r() * 0.22);
      const w = 0.004 + r() * 0.013;
      f.g.moveTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
      f.g.lineTo(x + Math.cos(a - w) * far * 1.2, y + Math.sin(a - w) * far * 1.2);
      f.g.lineTo(x + Math.cos(a + w) * far * 1.2, y + Math.sin(a + w) * far * 1.2);
    }
    f.g.fill();
  });
}

/* ---------- Partículas ---------- */
export interface BurstOptions {
  x: number;
  y: number;
  /** Segundos desde que salieron. */
  t: number;
  n: number;
  seed: number;
  colors: string[];
  speed: number;
  life: number;
  /** Dirección y abanico en radianes; sin dirección salen a todos lados. */
  angle?: number;
  spread?: number;
  gravity?: number;
  size?: number;
  /** Se frenan con el aire. */
  drag?: number;
}
const flight = (o: BurstOptions, r: () => number) => {
  const a = (o.angle ?? 0) + (r() - 0.5) * (o.spread ?? TAU);
  const v = o.speed * lerp(0.25, 1, r() ** 0.7);
  const life = o.life * lerp(0.45, 1, r());
  const drag = o.drag ?? 2;
  const pos = (t: number) => {
    const d = (1 - Math.exp(-drag * t)) / drag;
    return [o.x + Math.cos(a) * v * d, o.y + Math.sin(a) * v * d + ((o.gravity ?? 0) * t * t) / 2] as const;
  };
  return { life, pos };
};
/** Chispas: rayas brillantes que siguen su trayectoria. */
export function sparks(f: Frame, o: BurstOptions) {
  if (o.t < 0 || o.t > o.life) return;
  const { g } = f;
  const r = rng(o.seed);
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.lineCap = 'round';
  for (let i = 0; i < o.n * f.q; i++) {
    const p = flight(o, r);
    const size = (o.size ?? 2) * lerp(0.5, 1.4, r());
    const color = o.colors[Math.floor(r() * o.colors.length)];
    const k = o.t / p.life;
    if (k >= 1) continue;
    const [x, y] = p.pos(o.t);
    const [px, py] = p.pos(Math.max(0, o.t - 0.045));
    g.globalAlpha = (1 - k) ** 1.3;
    g.strokeStyle = color;
    g.lineWidth = size * (1 - k * 0.6);
    g.beginPath();
    g.moveTo(px, py);
    g.lineTo(x, y);
    g.stroke();
  }
  g.restore();
}
/** Pedazos que giran: piedra, astillas o tinta. */
export function debris(f: Frame, o: BurstOptions & { spin?: number; long?: number; edge?: string; drops?: boolean }) {
  if (o.t < 0 || o.t > o.life) return;
  const { g } = f;
  const r = rng(o.seed);
  for (let i = 0; i < o.n * f.q; i++) {
    const p = flight(o, r);
    const size = (o.size ?? 10) * lerp(0.3, 1.25, r() ** 1.6);
    const color = o.colors[Math.floor(r() * o.colors.length)];
    const turn = (r() - 0.5) * (o.spin ?? 16);
    const shape = Array.from({ length: 6 }, (_, j) => [((j + r() * 0.7) / 6) * TAU, lerp(0.55, 1, r())]);
    const k = o.t / p.life;
    if (k >= 1) continue;
    const [x, y] = p.pos(o.t);
    g.save();
    g.globalAlpha *= 1 - k ** 4;
    g.translate(x, y);
    if (o.drops) {
      // Gota estirada en la dirección en que vuela
      const [px, py] = p.pos(Math.max(0, o.t - 0.03));
      g.rotate(Math.atan2(y - py, x - px));
      const l = size * (1 + Math.min(2.2, Math.hypot(x - px, y - py) / (size * 1.6)));
      g.fillStyle = color;
      g.beginPath();
      g.moveTo(-l * 1.5, 0);
      g.quadraticCurveTo(0, -size * 0.75, l * 0.6, -size * 0.4);
      g.arc(l * 0.6, 0, size * 0.4, -Math.PI / 2, Math.PI / 2);
      g.quadraticCurveTo(0, size * 0.75, -l * 1.5, 0);
      g.fill();
      g.restore();
      continue;
    }
    g.rotate(turn * o.t + i);
    g.scale(o.long ?? 1, 1);
    const path = (d: number, m: number) => {
      g.beginPath();
      shape.forEach(([a, l], j) => (j ? g.lineTo(Math.cos(a) * l * size * m + d, Math.sin(a) * l * size * m + d) : g.moveTo(Math.cos(a) * l * size * m + d, Math.sin(a) * l * size * m + d)));
      g.closePath();
      g.fill();
    };
    g.fillStyle = o.edge ?? '#0b0807';
    path(size * 0.12, 1);
    g.fillStyle = color;
    path(-size * 0.06, 0.9);
    g.restore();
  }
}
/**
 * Partículas que llenan la pantalla sin fin (hojas, brasas, ceniza). `vx`/`vy` en px por segundo; `draw` pinta una en el
 * origen con su tamaño ya aplicado.
 */
export function drift(f: Frame, o: { n: number; seed: number; vx: number; vy: number; sway?: number; size: number; alpha?: number; t?: number }, draw: (g: G, i: number, turn: number, r: number) => void) {
  const { g, w, h } = f;
  const t = o.t ?? f.t;
  const r = rng(o.seed);
  const m = 40;
  const area = Math.sqrt((w * h) / (390 * 800));
  for (let i = 0; i < o.n * f.q * Math.min(2, area); i++) {
    const [a, b, depth, phase, own] = [r(), r(), lerp(0.45, 1.25, r()), r() * TAU, r()];
    const x = ((((a * (w + 2 * m) + o.vx * depth * t + Math.sin(t * 0.9 + phase) * (o.sway ?? 0)) % (w + 2 * m)) + (w + 2 * m)) % (w + 2 * m)) - m;
    const y = ((((b * (h + 2 * m) + o.vy * depth * t) % (h + 2 * m)) + (h + 2 * m)) % (h + 2 * m)) - m;
    g.save();
    g.globalAlpha *= (o.alpha ?? 1) * lerp(0.45, 1, own) * (0.75 + 0.25 * Math.sin(t * 2 + phase));
    g.translate(x, y);
    g.scale(o.size * depth, o.size * depth);
    draw(g, i, t * lerp(0.6, 1.8, own) + phase, own);
    g.restore();
  }
}
/** Brasa para `drift`. */
export const ember = (hot: string, glowColor: string) => (g: G) => {
  glow(g, 0, 0, 5, glowColor, 0.8);
  g.fillStyle = hot;
  g.beginPath();
  g.arc(0, 0, 0.9, 0, TAU);
  g.fill();
};
/** Hoja que voltea, para `drift`. */
export const leaf = (colors: string[], long = 2.6) => (g: G, i: number, turn: number) => {
  g.rotate(turn);
  g.scale(1, 0.25 + 0.75 * Math.abs(Math.cos(turn * 1.7)));
  g.fillStyle = colors[i % colors.length];
  g.beginPath();
  g.moveTo(-long, 0);
  g.quadraticCurveTo(0, -1.5, long, 0);
  g.quadraticCurveTo(0, 1.5, -long, 0);
  g.fill();
};
/** Pluma, para `drift` y explosiones. */
export const feather = (color: string, quill: string) => (g: G, _i: number, turn: number) => {
  g.rotate(turn * 0.7);
  g.scale(1, 0.4 + 0.6 * Math.abs(Math.sin(turn)));
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(-6, 0);
  g.bezierCurveTo(-3, -3.2, 3, -2.8, 6.5, -0.2);
  g.bezierCurveTo(3, 2, -2, 2.4, -6, 0);
  g.fill();
  g.strokeStyle = quill;
  g.lineWidth = 0.4;
  g.beginPath();
  g.moveTo(-8, 0.4);
  g.quadraticCurveTo(0, -0.4, 6, -0.2);
  g.stroke();
};

/* ---------- Grietas ---------- */
/** Grietas que se abren desde un punto, con canto iluminado. */
export function cracks(g: G, x: number, y: number, reach: number, seed: number, k: number, dark: string, light: string, width = 5, arms = 9) {
  if (k <= 0) return;
  const r = rng(seed);
  const wedge = (pts: number[][], w: number, color: string, d: number) => {
    g.fillStyle = color;
    g.beginPath();
    const n = pts.length - 1;
    pts.forEach(([a, b], i) => (i ? g.lineTo(a + d, b + d) : g.moveTo(a + d, b + d)));
    for (let i = n; i >= 0; i--) {
      const e = w * (1 - i / n);
      g.lineTo(pts[i][0] + e * 0.8 + d, pts[i][1] + e + d);
    }
    g.fill();
  };
  const arm = (x0: number, y0: number, a0: number, len: number, w: number, depth: number) => {
    const pts = [[x0, y0]];
    let a = a0;
    const steps = 7;
    const forks: [number, number, number][] = [];
    for (let i = 0; i < steps; i++) {
      a += (r() - 0.5) * 0.95;
      a = lerp(a, a0, 0.35);
      const l = (len / steps) * lerp(0.6, 1.4, r());
      pts.push([pts[i][0] + Math.cos(a) * l, pts[i][1] + Math.sin(a) * l]);
      if (depth && r() < 0.34) forks.push([i + 1, a + (r() < 0.5 ? -0.9 : 0.9), len * 0.38]);
    }
    const shown = pts.slice(0, Math.max(2, Math.ceil(pts.length * k)));
    wedge(shown, w, light, 1.4);
    wedge(shown, w, dark, 0);
    for (const [i, b, l] of forks) if (i < shown.length) arm(pts[i][0], pts[i][1], b, l, w * 0.55, 0);
  };
  for (let i = 0; i < arms; i++) arm(x, y, ((i + r() * 0.7) / arms) * TAU, reach * lerp(0.55, 1, r()), width * lerp(0.6, 1.2, r()), 1);
}

/* ---------- Pantalla partida ---------- */
/** Recorta una mitad del plano: `side` 1 abajo, -1 arriba de la recta que pasa por el centro con ese ángulo. */
function half(f: Frame, angle: number, side: number, cx = f.w / 2, cy = f.h / 2) {
  const far = f.w + f.h;
  f.g.translate(cx, cy);
  f.g.rotate(angle);
  f.g.beginPath();
  f.g.rect(-far, side > 0 ? 0 : -far, far * 2, far);
  f.g.clip();
  f.g.rotate(-angle);
  f.g.translate(-cx, -cy);
}
/**
 * Parte lo ya dibujado con uno o varios cortes paralelos y desliza las franjas en sentidos alternos. `cuts` son las
 * distancias al centro, de menor a mayor.
 */
export function split(f: Frame, angle: number, gap: number, light: string, cuts = [0]) {
  if (gap <= 0) return;
  const { g } = f;
  const { width, height } = g.canvas;
  const copy = cached('partida', width, height, () => undefined);
  const c = copy.getContext('2d')!;
  c.clearRect(0, 0, width, height);
  c.drawImage(g.canvas, 0, 0);
  const far = f.w + f.h;
  const edges = [-far, ...cuts, far];
  const open = gap * 0.32;
  for (let i = 0; i <= cuts.length; i++) {
    const side = i % 2 ? 1 : -1;
    const lift = (i - cuts.length / 2) * open;
    g.save();
    g.translate(Math.cos(angle) * gap * side - Math.sin(angle) * lift, Math.sin(angle) * gap * side + Math.cos(angle) * lift);
    g.translate(f.w / 2, f.h / 2);
    g.rotate(angle);
    g.beginPath();
    g.rect(-far, edges[i], far * 2, edges[i + 1] - edges[i]);
    g.clip();
    g.rotate(-angle);
    g.drawImage(copy, -f.w / 2, -f.h / 2, f.w, f.h);
    g.restore();
  }
  g.save();
  g.translate(f.w / 2, f.h / 2);
  g.rotate(angle);
  g.fillStyle = light;
  cuts.forEach((y, i) => g.fillRect(-far, y + (i - cuts.length / 2) * open, far * 2, open));
  g.restore();
}
/** Telón: dos mitades que se abren y dejan ver la app. `paint` dibuja el telón completo. */
export function curtain(f: Frame, angle: number, k: number, paint: () => void) {
  if (k >= 1) return;
  const d = k * (f.w + f.h) * 0.62;
  for (const side of [-1, 1]) {
    f.g.save();
    f.g.translate(-Math.sin(angle) * d * side, Math.cos(angle) * d * side);
    half(f, angle, side);
    paint();
    f.g.restore();
  }
}

/* ---------- Texto ---------- */
export interface TitleOptions {
  y: number;
  /** Segundos desde que entra. */
  t: number;
  /** Alto de la letra en un teléfono. */
  size?: number;
  fill: string | [string, string, string];
  stroke: string;
  glow?: string;
  tilt?: number;
  /** Ancho máximo como parte de la pantalla. */
  max?: number;
  alpha?: number;
  /** De qué tamaño cae: 3 = desde muy cerca. */
  from?: number;
}
/** Palabra que cae como sello, con borde grueso y bisel. */
export function title(f: Frame, word: string, o: TitleOptions) {
  if (o.t < 0 || !word) return;
  const { g } = f;
  const drop = seg(o.t, 0, 0.16);
  g.save();
  g.font = f.font.replace('%', String(100));
  const size = Math.min((o.size ?? 78) * f.s, ((f.w * (o.max ?? 0.86)) / g.measureText(word).width) * 100);
  g.font = f.font.replace('%', size.toFixed(1));
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineJoin = 'round';
  g.globalAlpha *= (o.alpha ?? 1) * clamp(drop * 2);
  g.translate(f.w / 2, o.y);
  g.rotate(o.tilt ?? 0);
  const z = lerp(o.from ?? 2.6, 1, drop < 1 ? drop ** 2 : 1) * (1 + 0.05 * Math.sin(clamp(seg(o.t, 0.16, 0.4)) * Math.PI));
  g.scale(z, z);
  if (o.glow) glow(g, 0, 0, size * 2.4, o.glow, 0.5);
  g.strokeStyle = o.stroke;
  g.lineWidth = size * 0.2;
  g.strokeText(word, size * 0.035, size * 0.06);
  if (Array.isArray(o.fill)) {
    const l = g.createLinearGradient(0, -size * 0.45, 0, size * 0.45);
    l.addColorStop(0, o.fill[0]);
    l.addColorStop(0.52, o.fill[1]);
    l.addColorStop(0.54, o.fill[2]);
    l.addColorStop(1, o.fill[1]);
    g.fillStyle = l;
  } else g.fillStyle = o.fill;
  g.fillText(word, 0, 0);
  g.restore();
}
/** Emblema del estilo centrado en un punto. */
export function emblem(f: Frame, x: number, y: number, size: number, alpha: number, turn = 0, blend?: GlobalCompositeOperation) {
  if (!f.emblem || !f.emblem.complete) return;
  layer(f.g, alpha, () => {
    f.g.translate(x, y);
    f.g.rotate(turn);
    f.g.drawImage(f.emblem!, -size / 2, -size / 2, size, size);
  }, blend);
}
const crests = new WeakMap<HTMLImageElement, Map<string, HTMLCanvasElement>>();
/** Emblema protagonista: con contorno y halo propios, para que se lea sobre fuego, humo o luz. Va después de la atmósfera. */
export function crest(f: Frame, x: number, y: number, size: number, alpha: number, halo: string, wide = 1) {
  const img = f.emblem;
  if (!img?.complete || size <= 0) return;
  const made = crests.get(img) ?? new Map<string, HTMLCanvasElement>();
  crests.set(img, made);
  let c = made.get(halo);
  if (!c) {
    c = document.createElement('canvas');
    c.width = c.height = 640;
    const g = c.getContext('2d')!;
    g.shadowColor = halo;
    for (const blur of [44, 20, 8, 8]) {
      g.shadowBlur = blur;
      g.drawImage(img, 64, 64, 512, 512);
    }
    g.shadowBlur = 0;
    g.drawImage(img, 64, 64, 512, 512);
    made.set(halo, c);
  }
  const z = size * 1.25;
  layer(f.g, alpha, () => {
    f.g.translate(x, y);
    f.g.scale(wide, 1);
    f.g.drawImage(c, -z / 2, -z / 2, z, z);
  });
}
/** Aviso redondo del fin del descanso: cabe entre el título y el botón de pausa sin tapar el texto. */
export function badge(f: Frame, alpha: number, back: string, edge: string, paint?: (x: number, y: number, r: number) => void) {
  const { g, w, s, t } = f;
  const [x, y, r] = [w / 2, 27 * s, 21 * s * outBack(seg(t, 0, 0.22))];
  if (r <= 0) return;
  layer(g, alpha, () => {
    glow(g, x, y, r * 2, edge, 0.55);
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fillStyle = back;
    g.fill();
    g.lineWidth = 2 * s;
    g.strokeStyle = edge;
    g.stroke();
    if (paint) paint(x, y, r);
    else emblem(f, x, y, r * 1.45, 1);
  });
}
export const popIn = (t: number, a: number, len = 0.3) => outBack(seg(t, a, a + len));
