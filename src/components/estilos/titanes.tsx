import busto from './titan-busto.webp';
import { jitter } from './shared';

const BRICKS = Array.from({ length: 9 }, (_, r) => `M0 ${620 + r * 22}H400${Array.from({ length: 8 }, (_, c) => `M${c * 56 + (r % 2) * 28} ${620 + r * 22}v22`).join('')}`).join('');
const PUFFS = Array.from({ length: 14 }, (_, i) => ({ x: (i * 71) % 400, r: 38 + jitter(i) * 46, d: jitter(i, 23) }));
export const Backdrop = () => (
  <>
    <defs>
      <radialGradient id="ti-heat" cx="0.78" cy="0.18" r="0.62">
        <stop offset="0" stopColor="#d2482c" stopOpacity="0.42" />
        <stop offset="1" stopColor="#141110" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="ti-puff">
        <stop offset="0" stopColor="#f6ede5" stopOpacity="0.16" />
        <stop offset="1" stopColor="#f6ede5" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="400" height="800" fill="url(#ti-heat)" />
    {PUFFS.map(({ x, r, d }, i) => (
      <circle key={i} cx={x} cy={420 + d * 220} r={r * 1.7} fill="url(#ti-puff)" />
    ))}
    <rect y="620" width="400" height="180" fill="#4a4038" opacity="0.28" />
    <path d={BRICKS} stroke="#cdb4a0" strokeWidth="1.5" opacity="0.13" />
  </>
);
export const Mark = () => (
  <>
    <defs>
      <linearGradient id="ti-down" x2="0" y2="1">
        <stop offset="0.55" stopColor="#fff" />
        <stop offset="1" stopColor="#000" />
      </linearGradient>
      <mask id="ti-fade">
        <rect x={40} y={36} width={520} height={410} fill="url(#ti-down)" />
      </mask>
    </defs>
    <image href={busto} x={40} y={36} width={520} height={410} opacity={0.26} mask="url(#ti-fade)" />
  </>
);
