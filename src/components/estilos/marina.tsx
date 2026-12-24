import { motion } from 'motion/react';
import Gull from '../emblemas/Marina';
import { Place, Pop, type FxProps } from './shared';

const CLOUD = 'M0 40C-6 22 14 12 26 20C32 2 62 2 68 20C84 10 104 24 96 40Z';
const SEA = 'M-60 0q25 -26 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0V900H-60Z';
export const Backdrop = () => (
  <>
    <defs>
      <linearGradient id="ma-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#9cc9ee" stopOpacity="0.55" />
        <stop offset="0.45" stopColor="#eef4fa" stopOpacity="0" />
      </linearGradient>
    </defs>
    <rect width="400" height="800" fill="url(#ma-sky)" />
    <g fill="#fff" opacity="0.8">
      <path d={CLOUD} transform="translate(20 96)" />
      <path d={CLOUD} transform="translate(250 330) scale(1.3)" />
      <path d={CLOUD} transform="translate(-30 480) scale(1.2)" />
    </g>
    <Place x={290} y={190} size={280} opacity={0.13}>
      <Gull />
    </Place>
    <path d={SEA} transform="translate(0 690)" fill="#1b6fb8" opacity="0.12" />
    <path d={SEA} transform="translate(-20 736)" fill="#1b6fb8" opacity="0.17" />
  </>
);
export const Fx = ({ big, T }: FxProps) => (
  <>
    {[0, 1].map((i) => (
      <motion.g key={i} initial={{ y: 820, x: i * -30 }} animate={{ y: [820, (big ? 470 : 640) + i * 50, 840], x: i * -30 + 40 }} transition={{ duration: T, ease: 'easeInOut' }}>
        <path d={SEA} fill={i ? '#155fa6' : '#5aa9e2'} opacity={i ? 0.75 : 0.5} />
      </motion.g>
    ))}
    <Pop T={T} size={big ? 230 : 130} y={big ? 240 : 400} spin={-14}>
      <circle cx={50} cy={50} r={58} fill="#fff" stroke="#155fa6" strokeWidth={3} />
      <circle cx={50} cy={50} r={53} fill="none" stroke="#c4941e" strokeWidth={1.5} />
      <Gull />
    </Pop>
  </>
);
