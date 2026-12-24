import { motion } from 'motion/react';
import Cross from '../emblemas/Alquimista';
import { Place, Pop, type FxProps } from './shared';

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
const bolt = (a: number, len: number) => `M${[0.32, 0.5, 0.62, 0.8, 1].map((k, i) => at(len * k, a + (i % 2 ? 7 : -6))).join('L')}`;
export const Backdrop = () => (
  <>
    <defs>
      <radialGradient id="al-coat" cx="0.8" cy="0.15" r="0.68">
        <stop offset="0" stopColor="#c0231f" stopOpacity="0.45" />
        <stop offset="1" stopColor="#120c0c" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="400" height="800" fill="url(#al-coat)" />
    <g transform="translate(306 195) scale(1.9)" opacity="0.16">
      <Circle />
    </g>
    <Place x={306} y={195} size={150} opacity={0.2}>
      <Cross />
    </Place>
    <g transform="translate(40 730) scale(1.7)" opacity="0.08">
      <Circle />
    </g>
  </>
);
export const Fx = ({ big, T }: FxProps) => (
  <>
    <g transform={`translate(200 ${big ? 250 : 400}) scale(${big ? 1.75 : 1.1})`} fill="none">
      <motion.g initial={{ rotate: -50, opacity: 0 }} animate={{ rotate: 20, opacity: [0, 1, 1, 0] }} transition={{ duration: T, ease: 'easeOut', opacity: { duration: T, times: [0, 0.12, 0.7, 1] } }} stroke="#eebb45" strokeWidth={2}>
        {CIRCLE.map((d, i) => (
          <motion.path key={i} d={d} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: T * 0.5, delay: i * T * 0.03, ease: 'easeOut' }} />
        ))}
      </motion.g>
      {[10, 58, 104, 152, 205, 248, 300, 340].slice(0, big ? 8 : 5).map((a, i) => (
        <motion.path key={a} d={bolt(a, 175)} stroke={i % 2 ? '#fff' : '#58b7ff'} strokeWidth={i % 2 ? 1.6 : 3} strokeLinejoin="bevel" initial={{ opacity: 0 }} animate={{ opacity: [0, 0, 1, 0.2, 1, 0] }} transition={{ duration: T * 0.75, delay: (i % 3) * T * 0.06 }} />
      ))}
    </g>
    {big && (
      <Pop T={T} size={170} y={250}>
        <Cross />
      </Pop>
    )}
  </>
);
