import { useId } from 'react';
import { MUSCLE_NAME, type MuscleId } from '@/data/musculos';
import { prefersReducedMotion } from '@/hooks/useAnime';
import { RANK_NAME, type MuscleRank } from '@/lib/ranks';
import { BACK, BACK_DETAIL, fiberPath, FRONT, FRONT_DETAIL, HALF, HEIGHT, SILHOUETTE, smooth, type Pt, type Region } from './body-shapes';
import { fillOf, isShiny, RANK_COLOR, RankTextures, textureOf } from './ranks-style';

type Ranks = Partial<Record<MuscleId, MuscleRank>>;

// La silueta completa en un solo trazo: la mitad dibujada y su espejo, sin repetir los puntos del eje.
const OUTLINE = smooth([...SILHOUETTE, ...SILHOUETTE.filter(([x]) => x !== 0).reverse().map(([x, y]): Pt => [-x, y])]);
const shapes = (regions: Region[]) => regions.map((r, i) => ({ key: i, muscle: r.muscle, d: smooth(r.points), fibers: fiberPath(r) }));
const VIEWS = [
  { name: 'Frente', regions: shapes(FRONT), detail: FRONT_DETAIL.map((p) => smooth(p)) },
  { name: 'Espalda', regions: shapes(BACK), detail: BACK_DETAIL.map((p) => smooth(p)) },
];

/**
 * El cuerpo de frente y de espalda. Cada músculo se arma por capas: metal de su rango, textura, fibras,
 * volumen y borde; oro, platino y diamante llevan además un destello que los recorre.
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
                  <stop offset="0%" stopColor="#fff" stopOpacity="0.13" />
                  <stop offset="100%" stopColor="#fff" stopOpacity="0" />
                </radialGradient>
                <radialGradient id={`${id}-piso`}>
                  <stop offset="0%" stopColor="#000" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#000" stopOpacity="0" />
                </radialGradient>
                <linearGradient id={`${id}-piel`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3a3a41" />
                  <stop offset="45%" stopColor="#232327" />
                  <stop offset="100%" stopColor="#1a1a1d" />
                </linearGradient>
                {v.regions.map((r) => (
                  <clipPath key={r.key} id={`${id}-c${r.key}`}>
                    <path d={r.d} />
                  </clipPath>
                ))}
              </defs>

              {/* Luz detrás del torso y sombra en el piso */}
              <ellipse cx={0} cy={145} rx={HALF} ry={155} fill={`url(#${id}-foco)`} />
              <ellipse cx={0} cy={410} rx={52} ry={8} fill={`url(#${id}-piso)`} />
              <path d={OUTLINE} fill={`url(#${id}-piel)`} stroke="#fff" strokeOpacity={0.16} strokeWidth={0.8} />

              {[1, -1].map((side) => (
                <g key={side} transform={side < 0 ? 'scale(-1 1)' : undefined}>
                  {v.detail.map((d) => (
                    <path key={d} d={d} fill="#fff" fillOpacity={0.06} stroke="#000" strokeOpacity={0.45} strokeWidth={0.7} />
                  ))}
                  {v.regions.map((r) => {
                    const rank = ranks[r.muscle]?.rank;
                    return (
                      <g key={r.key} onClick={() => onSelect(r.muscle)} className="cursor-pointer">
                        <title>{`${MUSCLE_NAME[r.muscle]}: ${rank ? RANK_NAME[rank] : 'sin rango'}`}</title>
                        <path d={r.d} fill={fillOf(id, rank)} stroke="#050506" strokeWidth={1.1} strokeLinejoin="round" />
                        <g clipPath={`url(#${id}-c${r.key})`}>
                          {rank && <path d={r.d} fill={textureOf(id, rank)} />}
                          <path d={r.fibers} fill="none" stroke="#000" strokeOpacity={rank === 'bronce' ? 0.16 : rank ? 0.3 : 0.38} strokeWidth={0.6} />
                          <path d={r.fibers} fill="none" stroke="#fff" strokeOpacity={rank === 'bronce' ? 0.08 : rank ? 0.22 : 0.07} strokeWidth={0.45} transform="translate(0.65 0.4)" />
                          <path d={r.d} fill={`url(#${id}-volumen)`} />
                          {shine && rank && isShiny(rank) && <path d={r.d} fill={`url(#${id}-destello)`} />}
                          {/* Filo de luz por dentro del borde (el trazo se recorta a la mitad) */}
                          <path d={r.d} fill="none" stroke="#fff" strokeOpacity={rank ? 0.42 : 0.12} strokeWidth={1.3} transform="translate(0.5 0.7)" />
                        </g>
                      </g>
                    );
                  })}
                  {/* El borde del músculo elegido va encima de todo, con el color de su rango */}
                  {v.regions
                    .filter((r) => r.muscle === selected)
                    .map((r) => {
                      const rank = ranks[r.muscle]?.rank;
                      return (
                        <g key={r.key} fill="none" strokeLinejoin="round" pointerEvents="none">
                          <path d={r.d} stroke={rank ? RANK_COLOR[rank] : '#fff'} strokeOpacity={0.35} strokeWidth={5} />
                          <path d={r.d} stroke="#fff" strokeWidth={1.5} />
                        </g>
                      );
                    })}
                </g>
              ))}
            </svg>
            <figcaption className="text-center text-[13px] font-semibold text-muted-foreground">{v.name}</figcaption>
          </figure>
        );
      })}
    </div>
  );
}
