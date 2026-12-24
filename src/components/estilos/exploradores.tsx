import { motion } from 'motion/react';
import Wings from '../emblemas/Exploradores';
import { Place, Pop, Slash, type FxProps } from './shared';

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
    <Place x={306} y={190} size={290} opacity={0.17}>
      <Wings />
    </Place>
    <path d="M-10 420Q170 470 420 300M-10 440Q190 500 420 340" fill="none" stroke="#f5f1e2" strokeWidth="1.5" opacity="0.1" />
  </>
);
export const Fx = ({ big, T }: FxProps) => (
  <>
    {[-1, 1].map((s) => (
      <motion.path key={s} d={`M${200 + s * 210} 820Q${200 + s * 120} 520 ${200 + s * 30} ${big ? 150 : 330}`} fill="none" stroke="#f5f1e2" strokeWidth={big ? 4 : 2.5} initial={{ pathLength: 0, opacity: 1 }} animate={{ pathLength: 1, opacity: [1, 1, 0] }} transition={{ duration: T * 0.8, ease: 'easeOut', opacity: { duration: T * 0.8, times: [0, 0.6, 1] } }} />
    ))}
    {[38, -38].map((a, i) => (
      <Slash key={a} angle={a} delay={T * (0.14 + i * 0.1)} T={T * 0.65} width={big ? 26 : 14} color={i ? '#5b9aea' : '#ffffff'} length={big ? 420 : 250} />
    ))}
    {big && (
      <Pop T={T} size={230} y={215}>
        <Wings />
      </Pop>
    )}
  </>
);
