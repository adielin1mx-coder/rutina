import { cached, layer } from './draw';
import { lerp, rng, type Frame } from './frame';

/** Barco de vela visto de lado: casco, tres palos y velas infladas. Lo comparten Piratas y Marina con otros colores. */
export interface ShipColors {
  hull: [string, string];
  trim: string;
  sail: [string, string];
  line: string;
  stripe?: string;
}
export function ship(f: Frame, key: string, x: number, y: number, size: number, tilt: number, c: ShipColors, mark: HTMLImageElement | null, alpha = 1) {
  const img = cached(`barco-${key}-${mark ? 1 : 0}`, 900, 900, (g) => {
    g.lineJoin = 'round';
    g.lineWidth = 6;
    g.strokeStyle = c.line;
    // Palos y jarcia
    for (const [mx, top, base] of [[250, 250, 640], [450, 90, 650], [640, 220, 640]]) {
      g.strokeStyle = c.line;
      g.lineWidth = 15;
      g.beginPath();
      g.moveTo(mx, base);
      g.lineTo(mx, top);
      g.stroke();
      g.lineWidth = 2;
      for (const d of [-1, 1]) {
        g.beginPath();
        g.moveTo(mx, top + 20);
        g.lineTo(mx + d * 95, base);
        g.stroke();
      }
    }
    const sail = (cx: number, top: number, wide: number, tall: number) => {
      const l = g.createLinearGradient(cx - wide, 0, cx + wide, 0);
      l.addColorStop(0, c.sail[1]);
      l.addColorStop(0.42, c.sail[0]);
      l.addColorStop(1, c.sail[1]);
      const path = () => {
        g.beginPath();
        g.moveTo(cx - wide * 0.86, top);
        g.quadraticCurveTo(cx, top + tall * 0.07, cx + wide * 0.86, top);
        g.bezierCurveTo(cx + wide * 1.2, top + tall * 0.35, cx + wide * 1.18, top + tall * 0.7, cx + wide, top + tall);
        g.quadraticCurveTo(cx, top + tall * 0.8, cx - wide, top + tall);
        g.bezierCurveTo(cx - wide * 0.86, top + tall * 0.7, cx - wide * 0.8, top + tall * 0.35, cx - wide * 0.86, top);
        g.closePath();
      };
      path();
      g.fillStyle = l;
      g.fill();
      if (c.stripe) {
        g.save();
        g.clip();
        g.fillStyle = c.stripe;
        for (let i = -3; i < 4; i += 2) g.fillRect(cx + i * wide * 0.3 - wide * 0.15, top - 10, wide * 0.3, tall + 30);
        g.restore();
      }
      path();
      g.strokeStyle = c.line;
      g.lineWidth = 6;
      g.stroke();
      g.lineWidth = 9;
      g.beginPath();
      g.moveTo(cx - wide * 0.98, top);
      g.lineTo(cx + wide * 0.98, top);
      g.stroke();
    };
    sail(250, 290, 84, 120);
    sail(250, 430, 104, 150);
    sail(640, 262, 80, 120);
    sail(640, 400, 100, 170);
    sail(450, 130, 92, 130);
    sail(450, 285, 138, 262);
    if (mark) g.drawImage(mark, 350, 305, 205, 205);
    // Casco
    const hull = () => {
      g.beginPath();
      g.moveTo(96, 560);
      g.lineTo(232, 580);
      g.lineTo(250, 632);
      g.lineTo(620, 632);
      g.lineTo(650, 590);
      g.quadraticCurveTo(760, 590, 846, 536);
      g.quadraticCurveTo(806, 700, 690, 792);
      g.lineTo(214, 792);
      g.quadraticCurveTo(120, 700, 96, 560);
      g.closePath();
    };
    const l = g.createLinearGradient(0, 560, 0, 790);
    l.addColorStop(0, c.hull[0]);
    l.addColorStop(1, c.hull[1]);
    hull();
    g.fillStyle = l;
    g.fill();
    g.save();
    g.clip();
    const r = rng(3);
    for (let y = 600; y < 790; y += 19) {
      g.fillStyle = 'rgb(0 0 0 / 0.28)';
      g.fillRect(80, y, 780, 2.5);
      for (let i = 0; i < 8; i++) g.fillRect(90 + r() * 740, y, 2.5, 19);
    }
    g.fillStyle = c.trim;
    g.fillRect(80, 640, 780, 12);
    g.restore();
    hull();
    g.strokeStyle = c.line;
    g.lineWidth = 8;
    g.stroke();
    for (let i = 0; i < 6; i++) {
      g.fillStyle = c.line;
      g.fillRect(262 + i * 66, 678, 32, 30);
      g.fillStyle = c.trim;
      g.fillRect(262 + i * 66, 674, 32, 5);
    }
    g.strokeStyle = c.line;
    g.lineWidth = 13;
    g.beginPath();
    g.moveTo(800, 560);
    g.lineTo(892, 470);
    g.stroke();
  });
  layer(f.g, alpha, () => {
    f.g.translate(x, y);
    f.g.rotate(tilt);
    f.g.drawImage(img, -size / 2, -size * 0.84, size, size);
  });
}

/** Ola con garra de espuma, al estilo de un grabado. Crece desde abajo hacia la izquierda o la derecha. */
export function wave(f: Frame, x: number, base: number, wide: number, tall: number, dir: number, colors: [string, string, string], line: string) {
  const { g } = f;
  g.save();
  g.translate(x, base);
  g.scale(dir, 1);
  const body = (k: number) => {
    g.beginPath();
    g.moveTo(-wide * 0.75, tall * 0.4);
    g.bezierCurveTo(-wide * 0.35 * k, tall * 0.05, -wide * 0.3 * k, -tall * 0.78 * k, wide * 0.16 * k, -tall * 0.98 * k);
    g.bezierCurveTo(wide * 0.42 * k, -tall * 1.02 * k, wide * 0.56 * k, -tall * 0.74 * k, wide * 0.5 * k, -tall * 0.52 * k);
    g.bezierCurveTo(wide * 0.36 * k, -tall * 0.74 * k, wide * 0.1 * k, -tall * 0.6 * k, wide * 0.12 * k, -tall * 0.26 * k);
    g.bezierCurveTo(wide * 0.16 * k, 0, wide * 0.5, tall * 0.1, wide * 0.9, tall * 0.4);
    g.closePath();
  };
  const l = g.createLinearGradient(0, -tall, 0, tall * 0.3);
  l.addColorStop(0, colors[1]);
  l.addColorStop(1, colors[2]);
  body(1);
  g.fillStyle = l;
  g.fill();
  g.strokeStyle = line;
  g.lineWidth = Math.max(1.5, tall * 0.008);
  g.stroke();
  // Vetas que siguen la curva
  g.save();
  g.clip();
  for (let i = 1; i < 7; i++) {
    g.strokeStyle = i % 2 ? colors[0] : line;
    g.globalAlpha = i % 2 ? 0.5 : 0.28;
    g.lineWidth = tall * 0.013;
    g.beginPath();
    g.moveTo(-wide * (0.7 - i * 0.09), tall * 0.4);
    g.bezierCurveTo(-wide * (0.32 - i * 0.05), tall * 0.05, -wide * (0.28 - i * 0.055), -tall * (0.76 - i * 0.04), wide * 0.2, -tall * (0.95 - i * 0.055));
    g.stroke();
  }
  g.restore();
  // Espuma: garras que cuelgan de la cresta. Primero todo el borde y encima el blanco, para que sea una sola mancha.
  for (const [grow, color] of [[Math.max(2, tall * 0.009), line], [0, colors[0]]] as const) {
    const r = rng(21);
    g.fillStyle = color;
    const N = 64;
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1);
      const a = -2.55 + u * 3.05;
      const [px, py] = [wide * (0.2 + Math.cos(a) * 0.33), -tall * (0.7 - Math.sin(a) * 0.29)];
      const z = tall * (0.013 + 0.026 * r()) * (0.5 + Math.sin(u * Math.PI) * 1.1);
      const [jx, jy] = [(r() - 0.5) * tall * 0.035, (r() - 0.5) * tall * 0.035 + Math.sin(f.t * 6 + i) * tall * 0.005];
      const long = tall * (0.05 + r() * 0.13) * Math.min(1, u * 2.4);
      g.beginPath();
      g.arc(px + jx, py + jy, z + grow, 0, 7);
      g.fill();
      if (i % 2) continue;
      // Garra curva hacia el hueco de la ola
      const w0 = z * 0.95 + grow;
      g.beginPath();
      g.moveTo(px + jx - w0, py + jy);
      g.quadraticCurveTo(px - w0 * 0.2, py + long * 0.72, px - long * 0.36 - grow, py + long + grow);
      g.quadraticCurveTo(px + w0 * 0.9, py + long * 0.72, px + jx + w0, py + jy);
      g.fill();
    }
    // Gotas sueltas
    for (let i = 0; i < 26; i++) {
      g.beginPath();
      g.arc(wide * lerp(-0.1, 0.72, r()), -tall * lerp(0.72, 1.12, r()), tall * 0.004 * (1 + r() * 2) + grow * 0.5, 0, 7);
      g.fill();
    }
  }
  g.restore();
}
