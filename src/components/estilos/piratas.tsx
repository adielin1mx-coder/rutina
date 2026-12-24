import { motion } from 'motion/react';
import Skull from '../emblemas/Piratas';
import { Place, type FxProps } from './shared';

const wave = (y: number, a: number, shift: number) => `M${-60 + shift} ${y}${Array.from({ length: 6 }, () => `q22 ${-a} 44 0t44 0`).join('')}V800H-60Z`;
export const Backdrop = () => (
  <>
    <defs>
      <radialGradient id="pi-sun" cx="0.8" cy="0.16" r="0.62">
        <stop offset="0" stopColor="#f6c343" stopOpacity="0.36" />
        <stop offset="0.5" stopColor="#1d6fa0" stopOpacity="0.22" />
        <stop offset="1" stopColor="#0a1a26" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="400" height="800" fill="url(#pi-sun)" />
    <Place x={308} y={190} size={300} opacity={0.17}>
      <Skull />
    </Place>
    <path d={wave(640, 26, 0)} fill="#1d6fa0" opacity="0.16" />
    <path d={wave(690, 30, -30)} fill="#1d6fa0" opacity="0.2" />
    <path d={wave(742, 24, -12)} fill="#0f4a72" opacity="0.35" />
  </>
);
const FLAG = ['M-150 -84C-90 -112 -40 -60 20 -84S120 -106 150 -84V84C90 60 60 106 0 84S-110 60 -150 84Z', 'M-150 -84C-100 -60 -50 -108 10 -84S110 -60 150 -84V84C100 108 50 60 -10 84S-100 108 -150 84Z'];
export const Fx = ({ big, T }: FxProps) => (
  <g transform={`translate(200 ${big ? 230 : 400}) scale(${big ? 1.05 : 0.62})`}>
    <motion.g initial={{ x: -260, opacity: 0 }} animate={{ x: [-260, 0, 0, 60], opacity: [0, 1, 1, 0] }} transition={{ duration: T, times: [0, 0.28, 0.75, 1], ease: 'easeOut' }}>
      <motion.path d={FLAG[0]} animate={{ d: [FLAG[0], FLAG[1], FLAG[0]] }} transition={{ duration: Math.max(0.5, T * 0.7), ease: 'easeInOut' }} fill="#101014" stroke="#f6c343" strokeWidth={2} />
      <Place x={0} y={0} size={140}>
        <Skull />
      </Place>
    </motion.g>
  </g>
);
