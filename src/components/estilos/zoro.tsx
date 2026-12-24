import Swords from '../emblemas/Zoro';
import { Place } from './shared';
import { MARK } from './marca';

const BAMBOO = [28, 66, 118, 356, 388];
export const Backdrop = () => (
  <>
    <defs>
      <radialGradient id="zo-glow" cx="0.8" cy="0.15" r="0.65">
        <stop offset="0" stopColor="#1f9d5b" stopOpacity="0.4" />
        <stop offset="1" stopColor="#08130e" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="400" height="800" fill="url(#zo-glow)" />
    <g opacity="0.1" fill="none" stroke="#46d387">
      {BAMBOO.map((x, i) => (
        <path key={x} d={`M${x} 800V${300 + i * 46}`} strokeWidth={9 + (i % 3) * 3} strokeDasharray={`${70 + i * 6} 4`} />
      ))}
      <path d="M66 470Q92 440 122 446M66 470Q96 470 116 490M356 520Q326 492 300 500M356 520Q328 524 312 546M118 610Q146 584 172 592" strokeWidth="6" />
    </g>
  </>
);
export const Mark = () => (
  <Place {...MARK.zoro} opacity={0.17}>
    <Swords />
  </Place>
);
