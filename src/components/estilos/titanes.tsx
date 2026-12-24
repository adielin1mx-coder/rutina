import { motion } from 'motion/react';
import Titan from '../emblemas/Titanes';
import { jitter, Place, Pop, type FxProps } from './shared';

const BRICKS = Array.from({ length: 9 }, (_, r) => `M0 ${620 + r * 22}H400${Array.from({ length: 8 }, (_, c) => `M${c * 56 + (r % 2) * 28} ${620 + r * 22}v22`).join('')}`).join('');
const PUFFS = Array.from({ length: 14 }, (_, i) => ({ x: (i * 71) % 400, r: 38 + jitter(i) * 46, d: jitter(i, 23) }));
const CRACK = 'M200 400L176 330 204 282 168 214 190 150M200 400L250 352 246 300 300 250M200 400L262 432 300 500 372 520M200 400L150 446 158 520 98 590M200 400L120 384 78 330 20 322';
export const Backdrop = () => (
  <>
    <defs>
      <radialGradient id="ti-heat" cx="0.78" cy="0.18" r="0.62">
        <stop offset="0" stopColor="#d2482c" stopOpacity="0.42" />
        <stop offset="1" stopColor="#141110" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="ti-puff">
        <stop offset="0" stopColor="#f6ede5" stopOpacity="0.16" />
        <stop offset="1" stopColor="#f6ede5" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="400" height="800" fill="url(#ti-heat)" />
    <Place x={300} y={200} size={290} opacity={0.16}>
      <Titan />
    </Place>
    {PUFFS.map(({ x, r, d }, i) => (
      <circle key={i} cx={x} cy={420 + d * 220} r={r * 1.7} fill="url(#ti-puff)" />
    ))}
    <rect y="620" width="400" height="180" fill="#4a4038" opacity="0.28" />
    <path d={BRICKS} stroke="#cdb4a0" strokeWidth="1.5" opacity="0.13" />
  </>
);
export const Fx = ({ big, T }: FxProps) => (
  <>
    <defs>
      <radialGradient id="ti-steam">
        <stop offset="0" stopColor="#fff" stopOpacity="0.75" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </radialGradient>
    </defs>
    <motion.path d={CRACK} fill="none" stroke="#f56e54" strokeWidth={big ? 9 : 5} strokeLinejoin="bevel" initial={{ pathLength: 0, opacity: 1 }} animate={{ pathLength: 1, opacity: [1, 1, 0] }} transition={{ duration: T, ease: 'easeOut', opacity: { duration: T, times: [0, 0.55, 1] } }} />
    <motion.path d={CRACK} fill="none" stroke="#fff3e0" strokeWidth={big ? 3 : 1.6} strokeLinejoin="bevel" initial={{ pathLength: 0, opacity: 1 }} animate={{ pathLength: 1, opacity: [1, 1, 0] }} transition={{ duration: T, ease: 'easeOut', opacity: { duration: T, times: [0, 0.55, 1] } }} />
    {big && (
      <Pop T={T} size={230} y={225}>
        <Titan />
      </Pop>
    )}
    {PUFFS.slice(0, big ? 14 : 8).map(({ x, r, d }, i) => (
      <motion.circle key={i} cx={x} r={r * (big ? 2 : 1.3)} fill="url(#ti-steam)" initial={{ cy: 860, opacity: 0 }} animate={{ cy: 860 - (big ? 560 : 360) - d * 160, opacity: [0, 0.8, 0] }} transition={{ duration: T * (0.7 + d * 0.3), ease: 'easeOut' }} />
    ))}
  </>
);
