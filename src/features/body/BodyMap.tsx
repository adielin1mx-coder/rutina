import { useId } from 'react';
import { MUSCLE_NAME, type MuscleId } from '@/data/musculos';
import { prefersReducedMotion } from '@/hooks/useAnime';
import { RANK_NAME, type MuscleRank } from '@/lib/ranks';
import { BACK, FRONT, HALF, HEIGHT } from './cuerpo.gen';
import frente from './cuerpo-frente.webp';
import espalda from './cuerpo-espalda.webp';
import { fillOf, isShiny, RANK_COLOR, RankTextures, textureOf } from './ranks-style';

type Ranks = Partial<Record<MuscleId, MuscleRank>>;

const VIEWS = [
  { name: 'Frente', ...FRONT, light: frente },
  { name: 'Espalda', ...BACK, light: espalda },
];

/**
 * El cuerpo de frente y de espalda, sacado de un atlas anatómico 3D (figures/cuerpo.mjs). Cada músculo se pinta
 * con el metal de su rango y encima va una sola imagen con las luces, sombras y líneas; oro, platino y diamante
 * llevan además un destello que los recorre.
 */
export function BodyMap({ ranks, selected, onSelect }: { ranks: Ranks; selected: MuscleId | null; onSelect: (m: MuscleId) => void }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const shine = !prefersReducedMotion() && Object.values(ranks).some((r) => r && isShiny(r.rank));
  return (
    <div className="grid grid-cols-2">
      {VIEWS.map((v, i) => {
        const id = `${uid}${i}`;
        return (
          <figure key={v.name} className="min-w-0">
            <svg viewBox={`${-HALF} 0 ${HALF * 2} ${HEIGHT}`} className="h-auto w-full" role="group" aria-label={`Cuerpo, ${v.name.toLowerCase()}`}>
              <RankTextures id={id} shine={shine} />
              <defs>
                <radialGradient id={`${id}-foco`}>
                  <stop offset="0%" stopColor="var(--foreground)" stopOpacity="0.1" />
                  <stop offset="100%" stopColor="var(--foreground)" stopOpacity="0" />
                </radialGradient>
                <radialGradient id={`${id}-piso`}>
                  <stop offset="0%" stopColor="#000" stopOpacity="0.6" />
                  <stop offset="100%" stopColor="#000" stopOpacity="0" />
                </radialGradient>
              </defs>
              <ellipse cx={0} cy={160} rx={HALF} ry={175} fill={`url(#${id}-foco)`} />
              <ellipse cx={0} cy={413} rx={58} ry={6} fill={`url(#${id}-piso)`} />
              <path d={v.body} fill="#4a4a53" />
              {v.muscles.map(({ muscle, d }) => {
                const rank = ranks[muscle]?.rank;
                return (
                  <g key={muscle} data-muscle={muscle} onClick={() => onSelect(muscle)} className="cursor-pointer">
                    <title>{`${MUSCLE_NAME[muscle]}: ${rank ? RANK_NAME[rank] : 'sin rango'}`}</title>
                    <path d={d} fill={rank ? fillOf(id, rank) : '#575760'} />
                    {rank && <path d={d} fill={textureOf(id, rank)} opacity={0.6} />}
                  </g>
                );
              })}
              <image href={v.light} x={-HALF} y={0} width={HALF * 2} height={HEIGHT} preserveAspectRatio="none" pointerEvents="none" />
              {shine && v.muscles.map(({ muscle, d }) => {
                const rank = ranks[muscle]?.rank;
                return rank && isShiny(rank) && <path key={muscle} d={d} fill={`url(#${id}-destello)`} opacity={0.6} pointerEvents="none" />;
              })}
              {/* El borde del músculo elegido va encima de todo, con el color de su rango */}
              {v.muscles
                .filter((m) => m.muscle === selected)
                .map(({ muscle, d }) => {
                  const rank = ranks[muscle]?.rank;
                  return (
                    <g key={muscle} data-selected={muscle} fill="none" strokeLinejoin="round" pointerEvents="none">
                      <path d={d} stroke={rank ? RANK_COLOR[rank] : '#fff'} strokeOpacity={0.4} strokeWidth={4} />
                      <path d={d} stroke="#fff" strokeWidth={1.2} />
                    </g>
                  );
                })}
            </svg>
            <figcaption className="text-center text-[13px] font-semibold text-muted-foreground">{v.name}</figcaption>
          </figure>
        );
      })}
    </div>
  );
}
