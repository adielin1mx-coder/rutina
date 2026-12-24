import { motion } from 'motion/react';
import Brand from '../emblemas/Berserk';
import { jitter, Place, Pop, Slash, type FxProps } from './shared';

const MARKS = Array.from({ length: 26 }, (_, i) => `M${(i * 53) % 400} ${(i * 97) % 800}l${-30 - jitter(i) * 70} ${90 + jitter(i, 29) * 120}`).join('');
export const Backdrop = () => (
  <>
    <defs>
      <radialGradient id="bk-sun" cx="0.78" cy="0.16" r="0.6">
        <stop offset="0" stopColor="#a3171a" stopOpacity="0.5" />
        <stop offset="0.45" stopColor="#4a0c10" stopOpacity="0.28" />
        <stop offset="1" stopColor="#0b0909" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="400" height="800" fill="url(#bk-sun)" />
    <path d={MARKS} stroke="#fff" strokeWidth="1" opacity="0.05" />
    <Place x={300} y={205} size={330} opacity={0.13}>
      <Brand />
    </Place>
    {/* Espadas clavadas en la colina */}
    <path d="M0 800V738Q90 700 190 722T400 690V800Z" fill="#000" opacity="0.6" />
    <path d="M58 722V640M46 660H70M118 712V654M108 668H128M236 722V626M221 650H251M300 712V660M290 672H310M352 700V636M340 654H364" stroke="#000" strokeWidth="5" opacity="0.65" />
  </>
);
export const Fx = ({ big, T }: FxProps) => (
  <>
    <Slash angle={-32} T={T * 0.8} width={big ? 46 : 24} color="#c4161c" length={big ? 420 : 300} />
    <Slash angle={-32} T={T * 0.7} width={big ? 18 : 9} color="#fff" length={big ? 420 : 300} />
    {big && (
      <Pop T={T} size={260} y={230}>
        <motion.g animate={{ filter: ['drop-shadow(0 0 2px #f00)', 'drop-shadow(0 0 16px #ff2a2a)', 'drop-shadow(0 0 4px #f00)'] }} transition={{ duration: T }}>
          <Brand />
        </motion.g>
      </Pop>
    )}
  </>
);
