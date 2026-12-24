import Wings from '../emblemas/Exploradores';
import { Place } from './shared';
import { MARK } from './marca';

const tree = (x: number, w: number, top: number) => `M${x} 800V${top}H${x + w}V800ZM${x - w * 1.3} ${top + 70}Q${x + w / 2} ${top - 130} ${x + w * 2.3} ${top + 70}Q${x + w / 2} ${top + 20} ${x - w * 1.3} ${top + 70}Z`;
export const Backdrop = () => (
  <>
    <defs>
      <radialGradient id="ex-glow" cx="0.8" cy="0.14" r="0.65">
        <stop offset="0" stopColor="#7fa650" stopOpacity="0.36" />
        <stop offset="1" stopColor="#10150f" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="400" height="800" fill="url(#ex-glow)" />
    {/* Bosque de árboles gigantes */}
    <path d={tree(20, 34, 470) + tree(120, 24, 560) + tree(330, 40, 500) + tree(262, 22, 600)} fill="#4d6b3a" opacity="0.17" />
    <path d="M-10 420Q170 470 420 300M-10 440Q190 500 420 340" fill="none" stroke="#f5f1e2" strokeWidth="1.5" opacity="0.1" />
  </>
);
export const Mark = () => (
  <Place {...MARK.exploradores} opacity={0.11}>
    <Wings />
  </Place>
);
