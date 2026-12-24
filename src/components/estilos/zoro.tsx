import Swords from '../emblemas/Zoro';
import { Place, Pop, Slash, type FxProps } from './shared';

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
    <Place x={300} y={200} size={330} opacity={0.17}>
      <Swords />
    </Place>
  </>
);
export const Fx = ({ big, T }: FxProps) => (
  <>
    {[-1, 0, 1].map((k) => (
      <g key={k}>
        <Slash angle={-58 + k * 7} y={400 + k * (big ? 78 : 46)} delay={(k + 1) * T * 0.09} T={T * 0.7} width={big ? 24 : 12} color="#46d387" length={big ? 460 : 280} />
        <Slash angle={-58 + k * 7} y={400 + k * (big ? 78 : 46)} delay={(k + 1) * T * 0.09} T={T * 0.6} width={big ? 9 : 5} color="#fff" length={big ? 460 : 280} />
      </g>
    ))}
    {big && (
      <Pop T={T} size={230} y={215}>
        <Swords />
      </Pop>
    )}
  </>
);
