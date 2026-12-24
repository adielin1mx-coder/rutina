import { useMemo, useRef, useState } from 'react';
import { MUSCLE_NAME, type MuscleId } from '@/data/musculos';
import { fmtWeight } from '@/lib/progression';
import { hasStandard, muscleRanks, RANK_DAYS, RANK_LEVEL, RANK_NAME, RANKS, type ExerciseRank, type MuscleRank, type RankId } from '@/lib/ranks';
import { useStore } from '@/lib/store';
import { usePrefs } from '@/lib/theme';
import { cn } from '@/lib/utils';
import { BodyForm } from './BodyForm';
import { BodyMap } from './BodyMap';
import { fillOf, RANK_COLOR, RankTextures, textureOf } from './ranks-style';

const ORDER = Object.keys(MUSCLE_NAME) as MuscleId[];

export default function MusclesView({ today }: { today: Date }) {
  const { sex, bodyKg } = usePrefs();
  const sessions = useStore((s) => s.sessions);
  const [picked, setPicked] = useState<MuscleId>('pecho');
  const ranks = useMemo(() => (sex && bodyKg ? muscleRanks(sessions, { sex, kg: bodyKg }, today) : {}), [sessions, sex, bodyKg, today]);
  const ready = !!sex && !!bodyKg;
  const map = useRef<HTMLElement>(null);
  // Desde la lista, el cuerpo y el detalle quedan más arriba: se lleva la vista hasta ellos.
  const pickFromList = (m: MuscleId) => {
    setPicked(m);
    if (map.current) window.scrollTo({ top: map.current.getBoundingClientRect().top + window.scrollY - 70, behavior: 'smooth' });
  };
  // Primero los que tienen rango, del más alto al más bajo.
  const list = [...ORDER].sort((a, b) => (ranks[b]?.score ?? -1) - (ranks[a]?.score ?? -1));

  return (
    <div className="space-y-5">
      {!ready && (
        <section className="rounded-2xl border border-neon/40 bg-surface p-4">
          <h2 className="font-display text-2xl font-black">Antes de darte rangos</h2>
          <p className="mt-1 mb-4 text-[14px] text-foreground/80">Tus pesos se comparan con los de gente de tu mismo sexo y en proporción a tu peso corporal.</p>
          <BodyForm />
        </section>
      )}

      <section ref={map} className="rounded-2xl border bg-surface p-3">
        <BodyMap ranks={ranks} selected={picked} onSelect={setPicked} />
        <Legend />
      </section>

      <Detail muscle={picked} rank={ranks[picked]} ready={ready} />

      <section>
        <h2 className="font-display mb-2 text-2xl font-black">Todos los músculos</h2>
        <ul className="divide-y divide-border overflow-hidden rounded-2xl border bg-surface">
          {list.map((m) => {
            const r = ranks[m];
            return (
              <li key={m}>
                <button onClick={() => pickFromList(m)} aria-pressed={picked === m} className={cn('flex min-h-12 w-full items-center gap-3 px-4 py-2 text-left', picked === m && 'bg-surface-2')}>
                  <Swatch rank={r?.rank} />
                  <span className="min-w-0 flex-1 text-[15px] font-semibold">{MUSCLE_NAME[m]}</span>
                  <span className="text-[14px] font-semibold" style={{ color: r ? RANK_COLOR[r.rank] : 'var(--muted-foreground)' }}>
                    {r ? RANK_NAME[r.rank] : hasStandard(m) ? 'Sin registros' : 'Sin tabla'}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <p className="text-[12.5px] text-muted-foreground">
        Cuenta tu mejor 1RM estimado de los últimos {RANK_DAYS} días y promedia los dos mejores ejercicios de cada músculo. Niveles de{' '}
        <a href="https://strengthlevel.com/strength-standards" target="_blank" rel="noreferrer" className="underline underline-offset-2">
          Strength Level
        </a>
        , hechos con lo que registra su comunidad. Las máquinas y poleas varían entre gimnasios: tómalo como referencia.
      </p>
      <p className="text-[12px] text-muted-foreground">
        Cuerpo adaptado de{' '}
        <a href="https://github.com/Z-Anatomy/Models-of-human-anatomy" target="_blank" rel="noreferrer" className="underline underline-offset-2">
          Z-Anatomy
        </a>{' '}
        y BodyParts3D (© The Database Center for Life Science), con licencia{' '}
        <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.es" target="_blank" rel="noreferrer" className="underline underline-offset-2">
          CC BY-SA 4.0
        </a>
        .
      </p>
    </div>
  );
}

function Swatch({ rank, size = 22 }: { rank?: RankId; size?: number }) {
  const id = `sw-${rank ?? 'x'}-${size}`;
  return (
    <svg width={size} height={size} viewBox="0 0 22 22" className="shrink-0" aria-hidden="true">
      {rank && <RankTextures id={id} />}
      {rank && <rect x="1" y="1" width="20" height="20" rx="6" fill={fillOf(id, rank)} />}
      {rank && <rect x="1" y="1" width="20" height="20" rx="6" fill={textureOf(id, rank)} />}
      {rank && <rect x="1" y="1" width="20" height="20" rx="6" fill={`url(#${id}-volumen)`} fillOpacity={0.6} />}
      <rect x="1" y="1" width="20" height="20" rx="6" fill="none" stroke={rank ? 'rgb(255 255 255 / 0.4)' : '#6b6770'} strokeDasharray={rank ? undefined : '3 2.5'} />
    </svg>
  );
}

function Legend() {
  return (
    <ul className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 border-t pt-3 sm:grid-cols-3" aria-label="Rangos, del más bajo al más alto">
      {RANKS.map((r) => (
        <li key={r} className="flex items-center gap-2 text-[13px]">
          <Swatch rank={r} size={20} />
          <span>
            <b className="font-semibold">{RANK_NAME[r]}</b> <span className="text-muted-foreground">{RANK_LEVEL[r].toLowerCase()}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

function Detail({ muscle, rank, ready }: { muscle: MuscleId; rank?: MuscleRank; ready: boolean }) {
  return (
    <section aria-live="polite" className="rounded-2xl border bg-surface p-4" style={rank ? { borderColor: `${RANK_COLOR[rank.rank]}66` } : undefined}>
      <div className="flex items-center gap-3">
        <Swatch rank={rank?.rank} size={44} />
        <div>
          <h2 className="font-display text-[28px] leading-none font-black">{MUSCLE_NAME[muscle]}</h2>
          <p className="mt-1 text-[14px] font-semibold" style={{ color: rank ? RANK_COLOR[rank.rank] : 'var(--muted-foreground)' }}>
            {rank ? `${RANK_NAME[rank.rank]}, ${RANK_LEVEL[rank.rank].toLowerCase()}` : 'Sin rango'}
          </p>
        </div>
      </div>
      {rank ? (
        <>
          <Meter score={rank.score} rank={rank.rank} />
          <ul className="mt-4 space-y-3">
            {rank.by.map((e) => (
              <Row key={e.exerciseId} e={e} />
            ))}
          </ul>
        </>
      ) : (
        <p className="mt-3 text-[14px] text-foreground/75">
          {!hasStandard(muscle)
            ? 'La rutina lo trabaja, pero no hay una tabla confiable para comparar cuánto carga la gente en esos ejercicios.'
            : ready
              ? `No hay registros suyos en los últimos ${RANK_DAYS} días. Al guardar una sesión aparece su rango.`
              : 'Falta tu peso corporal para calcularlo.'}
        </p>
      )}
    </section>
  );
}

function Meter({ score, rank }: { score: number; rank: RankId }) {
  const next = RANKS[RANKS.indexOf(rank) + 1];
  const pct = next ? Math.min(99, Math.floor((score % 1) * 100)) : 100;
  return (
    <div className="mt-3">
      <div className="h-2 overflow-hidden rounded-full bg-surface-2">
        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: RANK_COLOR[rank] }} />
      </div>
      <p className="tabular mt-1.5 text-[13px] text-muted-foreground">{next ? `${pct}% del camino a ${RANK_NAME[next]}` : 'El rango más alto'}</p>
    </div>
  );
}

function Row({ e }: { e: ExerciseRank }) {
  const kg = (n: number) => `${fmtWeight(Math.round(n * 2) / 2)} kg`;
  return (
    <li className="border-t pt-3 text-[14px]">
      <p className="flex items-baseline justify-between gap-3 font-semibold">
        {e.name}
        <span className="shrink-0" style={{ color: RANK_COLOR[e.rank] }}>
          {RANK_NAME[e.rank]}
        </span>
      </p>
      <p className="tabular mt-0.5 text-[13.5px] text-muted-foreground">
        1RM estimado {kg(e.max)}
        {e.bodyweight && ', con tu peso corporal'}
        {e.next && `. Siguiente rango: ${kg(Math.ceil(e.next * 2) / 2)}`}.
      </p>
      {e.estimated && <p className="mt-0.5 text-[12.5px] text-muted-foreground">Nivel estimado a partir de un ejercicio parecido.</p>}
    </li>
  );
}
