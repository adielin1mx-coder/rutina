import Gull from '../emblemas/Marina';
import { Place } from './shared';
import { MARK } from './marca';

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
    <path d={SEA} transform="translate(0 690)" fill="#1b6fb8" opacity="0.12" />
    <path d={SEA} transform="translate(-20 736)" fill="#1b6fb8" opacity="0.17" />
  </>
);
export const Mark = () => (
  <Place {...MARK.marina} opacity={0.13}>
    <Gull />
  </Place>
);
