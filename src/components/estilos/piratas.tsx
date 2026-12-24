import Skull from '../emblemas/Piratas';
import { Place } from './shared';
import { MARK } from './marca';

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
    <path d={wave(640, 26, 0)} fill="#1d6fa0" opacity="0.16" />
    <path d={wave(690, 30, -30)} fill="#1d6fa0" opacity="0.2" />
    <path d={wave(742, 24, -12)} fill="#0f4a72" opacity="0.35" />
  </>
);
export const Mark = () => (
  <Place {...MARK.piratas} opacity={0.11}>
    <Skull />
  </Place>
);
