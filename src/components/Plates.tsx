import type { Equip } from '@/data/rutina';
import { fmtWeight, type Unit } from '@/lib/progression';
import { plateLoad } from '@/lib/plates';

const W = 320;
const H = 96;
const MID = H / 2;
const COLLAR = 62; // distancia del centro al collarín
const MAX_PLATE = 78;

/**
 * La barra cargada para un peso total: discos reales por lado con sus colores.
 * Solo para barra y Smith; con otro equipo no dibuja nada.
 */
export function Plates({ weight, unit, equip }: { weight: number; unit: Unit; equip: Equip }) {
  const load = plateLoad(weight, unit, equip);
  if (!load) return null;

  // Cada lado: del collarín hacia afuera.
  let offset = 0;
  const placed = load.perSide.map((p) => {
    const t = p.size >= 1 ? 9 : 6;
    const item = { p, x: offset, t };
    offset += t + 1.5;
    return item;
  });
  const sideText = load.perSide.length ? load.perSide.map((p) => fmtWeight(p.w)).join(' + ') : 'sin discos';
  const label = `${fmtWeight(weight)} ${unit}: ${load.bar ? `barra de ${load.bar} ${unit} y ` : ''}${sideText} por lado`;

  return (
    <figure className="rounded-xl border bg-surface px-3 pt-2 pb-3">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={label}>
        {/* Barra */}
        <rect x={6} y={MID - 2.5} width={W - 12} height={5} rx={2.5} fill="#8d8f94" />
        <rect x={W / 2 - COLLAR + 8} y={MID - 3} width={2 * COLLAR - 16} height={6} rx={3} fill="#6f7176" />
        {/* Moleteado */}
        {Array.from({ length: 14 }, (_, i) => (
          <line key={i} x1={W / 2 - 34 + i * 5} x2={W / 2 - 34 + i * 5} y1={MID - 3} y2={MID + 3} stroke="#55575c" strokeWidth={1} />
        ))}
        {[-1, 1].map((dir) => (
          <g key={dir}>
            <rect x={W / 2 + dir * COLLAR - (dir < 0 ? 6 : 0)} y={MID - 9} width={6} height={18} rx={1.5} fill="#b9bbc0" />
            {placed.map(({ p, x, t }, i) => {
              const h = MAX_PLATE * p.size;
              const px = dir > 0 ? W / 2 + COLLAR + 7 + x : W / 2 - COLLAR - 7 - x - t;
              return <rect key={i} x={px} y={MID - h / 2} width={t} height={h} rx={2} fill={p.color} stroke="var(--surface)" strokeWidth={1.5} />;
            })}
          </g>
        ))}
      </svg>
      <figcaption className="mt-1 flex flex-wrap items-baseline justify-between gap-x-3 text-[13px]">
        <span>
          <span className="font-semibold">Por lado:</span> <span className="tabular">{sideText}</span>
          {load.rest > 0 && <span className="text-warn"> (faltan {fmtWeight(load.rest)} {unit})</span>}
        </span>
        <span className="text-muted-foreground">{load.bar ? `Barra de ${load.bar} ${unit}` : 'Sin contar la barra de la Smith'}</span>
      </figcaption>
    </figure>
  );
}
