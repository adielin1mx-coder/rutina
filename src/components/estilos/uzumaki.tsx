import Swirl from '../emblemas/Uzumaki';
import { Place } from './shared';
import { MARK } from './marca';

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
    {/* Remolinos de viento */}
    <g fill="none" stroke="#ff8f2b" strokeLinecap="round" strokeWidth="5" opacity="0.13">
      <path d="M-20 560C60 520 150 545 150 600C150 640 95 645 92 610C90 590 112 584 120 598" />
      <path d="M420 690C340 640 250 660 246 712C243 748 296 756 302 724C305 706 286 700 278 712" />
      <path d="M-10 742C50 720 110 726 170 760" />
    </g>
  </>
);
export const Mark = () => (
  <Place {...MARK.uzumaki} opacity={0.15}>
    <Swirl />
  </Place>
);
