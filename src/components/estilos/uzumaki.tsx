import { motion } from 'motion/react';
import Swirl, { SPIRAL } from '../emblemas/Uzumaki';
import { Place, type FxProps } from './shared';

export const Backdrop = () => (
  <>
    <defs>
      <radialGradient id="uz-glow" cx="0.85" cy="0.12" r="0.7">
        <stop offset="0" stopColor="#ff8f2b" stopOpacity="0.38" />
        <stop offset="0.5" stopColor="#c43a12" stopOpacity="0.14" />
        <stop offset="1" stopColor="#10182f" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="400" height="800" fill="url(#uz-glow)" />
    <Place x={322} y={180} size={330} opacity={0.15}>
      <Swirl />
    </Place>
    {/* Remolinos de viento */}
    <g fill="none" stroke="#ff8f2b" strokeLinecap="round" strokeWidth="5" opacity="0.13">
      <path d="M-20 560C60 520 150 545 150 600C150 640 95 645 92 610C90 590 112 584 120 598" />
      <path d="M420 690C340 640 250 660 246 712C243 748 296 756 302 724C305 706 286 700 278 712" />
      <path d="M-10 742C50 720 110 726 170 760" />
    </g>
  </>
);
export const Fx = ({ big, T }: FxProps) => (
  <g transform={`translate(200 ${big ? 280 : 400})`} fill="none" strokeLinecap="round">
    <motion.g initial={{ rotate: -260, scale: 0.4, opacity: 0 }} animate={{ rotate: 60, scale: big ? 3.6 : 2.2, opacity: [0, big ? 1 : 0.7, 0] }} transition={{ duration: T, ease: 'easeOut', opacity: { duration: T, times: [0, 0.3, 1] } }}>
      {[0, 180].map((a) => (
        <g key={a} transform={`rotate(${a}) translate(-50 -50)`}>
          <motion.path d={SPIRAL} stroke={a ? '#4a9bee' : '#ff8f2b'} strokeWidth={6} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: T * 0.6, ease: 'easeOut' }} />
        </g>
      ))}
    </motion.g>
  </g>
);
