import { useId } from 'react';
import { MUSCLE_NAME, type MuscleId } from '@/data/musculos';
import { RANK_NAME, type MuscleRank } from '@/lib/ranks';
import { BACK, FRONT, HALF, HEIGHT, SILHOUETTE, smooth, type Pt, type Region } from './body-shapes';
import { fillOf, RankTextures } from './ranks-style';

type Ranks = Partial<Record<MuscleId, MuscleRank>>;

// La silueta completa en un solo trazo: la mitad dibujada y su espejo, sin repetir los puntos del eje.
const OUTLINE = smooth([...SILHOUETTE, ...SILHOUETTE.filter(([x]) => x !== 0).reverse().map(([x, y]): Pt => [-x, y])]);
const paths = (regions: Region[]) => regions.map((r) => ({ muscle: r.muscle, d: smooth(r.points) }));
const VIEWS = [
  { name: 'Frente', regions: paths(FRONT) },
  { name: 'Espalda', regions: paths(BACK) },
];

/** El cuerpo de frente y de espalda: solo músculos, cada uno con el color y la textura de su rango. */
export function BodyMap({ ranks, selected, onSelect }: { ranks: Ranks; selected: MuscleId | null; onSelect: (m: MuscleId) => void }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <div className="grid grid-cols-2 gap-1">
      {VIEWS.map((v, i) => (
        <figure key={v.name} className="min-w-0">
          <svg viewBox={`${-HALF} 0 ${HALF * 2} ${HEIGHT}`} className="h-auto w-full" role="group" aria-label={`Cuerpo, ${v.name.toLowerCase()}`}>
            <RankTextures id={`${id}${i}`} />
            <path d={OUTLINE} fill="var(--surface-2)" />
            {[...v.regions]
              // El elegido va al final para que su borde no quede tapado.
              .sort((a, b) => Number(a.muscle === selected) - Number(b.muscle === selected))
              .map((r, k) => {
                const rank = ranks[r.muscle]?.rank;
                const on = r.muscle === selected;
                return (
                  <g key={`${r.muscle}-${r.d.slice(0, 12)}-${k}`} onClick={() => onSelect(r.muscle)} className="cursor-pointer">
                    <title>{`${MUSCLE_NAME[r.muscle]}: ${rank ? RANK_NAME[rank] : 'sin rango'}`}</title>
                    {[1, -1].map((side) => (
                      <path
                        key={side}
                        d={r.d}
                        transform={side < 0 ? 'scale(-1 1)' : undefined}
                        fill={rank ? fillOf(`${id}${i}`, rank) : '#232328'}
                        stroke={on ? '#fff' : rank ? '#0a0a0b' : '#6b6770'}
                        strokeWidth={on ? 2 : 0.9}
                        strokeDasharray={rank || on ? undefined : '2.5 2.5'}
                        strokeLinejoin="round"
                      />
                    ))}
                  </g>
                );
              })}
          </svg>
          <figcaption className="text-center text-[13px] font-semibold text-muted-foreground">{v.name}</figcaption>
        </figure>
      ))}
    </div>
  );
}
