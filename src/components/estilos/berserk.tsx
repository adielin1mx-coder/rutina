import Brand from '../emblemas/Berserk';
import { jitter, Place } from './shared';
import { MARK } from './marca';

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
    {/* Espadas clavadas en la colina */}
    <path d="M0 800V738Q90 700 190 722T400 690V800Z" fill="#000" opacity="0.6" />
    <path d="M58 722V640M46 660H70M118 712V654M108 668H128M236 722V626M221 650H251M300 712V660M290 672H310M352 700V636M340 654H364" stroke="#000" strokeWidth="5" opacity="0.65" />
  </>
);
export const Mark = () => (
  <Place {...MARK.berserk} opacity={0.2}>
    <Brand />
  </Place>
);
