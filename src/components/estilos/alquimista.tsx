import Cross from '../emblemas/Alquimista';
import { Place } from './shared';
import { MARK } from './marca';

const at = (r: number, deg: number) => `${(Math.sin((deg * Math.PI) / 180) * r).toFixed(1)} ${(-Math.cos((deg * Math.PI) / 180) * r).toFixed(1)}`;
const ring = (r: number) => `M0 ${-r}A${r} ${r} 0 1 1 0 ${r}A${r} ${r} 0 1 1 0 ${-r}`;
const poly = (r: number, n: number, turn = 0) => `M${Array.from({ length: n }, (_, i) => at(r, turn + (360 / n) * i)).join('L')}Z`;
/** Círculo de transmutación: anillos, hexagrama y nodos. */
const CIRCLE = [ring(98), ring(90), poly(90, 3), poly(90, 3, 180), ring(45), poly(45, 6, 30), ring(16)];
const RUNES = Array.from({ length: 24 }, (_, i) => `M${at(91.5, i * 15 + 4)}L${at(96.5, i * 15 + (i % 3) * 3)}${i % 2 ? `L${at(91.5, i * 15 + 9)}` : ''}`).join('');
const NODES = [0, 60, 120, 180, 240, 300].map((a) => at(66, a + 30).split(' ').map(Number));
const Circle = () => (
  <g fill="none" stroke="#eebb45" strokeWidth={1.4}>
    <path d={CIRCLE.join('')} />
    <path d={RUNES} />
    {NODES.map(([x, y]) => (
      <circle key={`${x}${y}`} cx={x} cy={y} r={7} />
    ))}
  </g>
);
export const Backdrop = () => (
  <>
    <defs>
      <radialGradient id="al-coat" cx="0.8" cy="0.15" r="0.68">
        <stop offset="0" stopColor="#c0231f" stopOpacity="0.45" />
        <stop offset="1" stopColor="#120c0c" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="400" height="800" fill="url(#al-coat)" />
    <g transform="translate(40 730) scale(1.7)" opacity="0.08">
      <Circle />
    </g>
  </>
);
/** Con el fondo vivo el círculo lo dibuja la animación, que gira. */
export const Mark = ({ live }: { live?: boolean }) => (
  <>
    {!live && (
      <g transform={`translate(${MARK.alquimista.x} ${MARK.alquimista.y}) scale(1.6)`} opacity="0.16">
        <Circle />
      </g>
    )}
    <Place {...MARK.alquimista} opacity={0.24}>
      <Cross />
    </Place>
  </>
);
