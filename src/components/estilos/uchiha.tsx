import { motion } from 'motion/react';
import Fan from '../emblemas/Uchiha';
import { Place, type FxProps } from './shared';

const Tomoe = () => <path d="M0 -13A13 13 0 1 1 -11 7C-20 0 -26 -10 -23 -24C-17 -14 -9 -12 0 -13Z" fill="#0a0a0f" />;
const Eye = ({ r }: { r: number }) => (
  <g transform={`scale(${r / 100})`}>
    <circle r={100} fill="#d3131b" stroke="#0a0a0f" strokeWidth={7} />
    <circle r={62} fill="none" stroke="#0a0a0f" strokeWidth={3} />
    <circle r={20} fill="#0a0a0f" />
    {[0, 120, 240].map((a) => (
      <g key={a} transform={`rotate(${a}) translate(0 -62)`}>
        <Tomoe />
      </g>
    ))}
  </g>
);
export const Backdrop = () => (
  <>
    <defs>
      <radialGradient id="uc-moon" cx="0.8" cy="0.17" r="0.62">
        <stop offset="0" stopColor="#c0141c" stopOpacity="0.42" />
        <stop offset="0.4" stopColor="#5a1030" stopOpacity="0.22" />
        <stop offset="1" stopColor="#0b0e1a" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="400" height="800" fill="url(#uc-moon)" />
    <Place x={312} y={190} size={290} opacity={0.14}>
      <Fan />
    </Place>
    <g transform="translate(40 700)" opacity="0.1">
      <Eye r={150} />
    </g>
  </>
);
export const Fx = ({ big, T }: FxProps) => (
  <g transform={`translate(200 ${big ? 260 : 400})`}>
    <motion.g initial={{ scale: 0.2, rotate: 0, opacity: 0 }} animate={{ scale: [0.2, 1, 1.15], rotate: big ? 720 : 360, opacity: [0, big ? 0.95 : 0.6, 0] }} transition={{ duration: T, ease: 'easeOut', opacity: { duration: T, times: [0, 0.35, 1] } }}>
      <Eye r={big ? 135 : 95} />
    </motion.g>
    <motion.circle r={100} fill="none" stroke="#ff5257" strokeWidth={big ? 8 : 4} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: big ? 3.6 : 2.2, opacity: [0, 0.8, 0] }} transition={{ duration: T * 0.9, ease: 'easeOut' }} />
  </g>
);
