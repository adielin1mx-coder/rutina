import { exerciseById } from '@/data/catalog';
import { daysOf, type ProgramId } from '@/data/programas';
import type { Skips } from './backup';
import { daysBetween, isoDate, parseIso } from './date';
import { weekOf } from './heatmap';
import { bestE1rm, blockInfo, liftedBar, toUnit, workingHistory, type Session, type Unit } from './progression';
import { targetSets } from './setPlan';
import { withVariant } from './variants';
import { weekVolume, type MuscleVolume } from './volume';

/*
 * Resumen de una semana y qué ajustar. Solo reglas locales sobre tu registro: si faltan datos,
 * no concluye nada.
 */

export const STALL_SESSIONS = 3;
/** Un ejercicio que ya no haces no está estancado. */
const STALL_RECENT_DAYS = 42;
const SKIP_DAYS = 28;
const LOW_VOLUME = 0.7;

export interface RecordHit {
  exerciseId: string;
  name: string;
  unit: Unit;
  e1rm: number;
  /** Mejora sobre la marca anterior. */
  gain: number;
}
export interface Stall {
  exerciseId: string;
  name: string;
  sessions: number;
  since: string;
}
export interface SkipCount {
  exerciseId: string;
  name: string;
  times: number;
  /** Motivo más repetido. */
  reason: string;
}
export interface Action {
  kind: 'dolor' | 'saltado' | 'estancado' | 'volumen' | 'bien';
  title: string;
  detail: string;
}
export interface WeekReport {
  from: string;
  to: string;
  /** La semana ya terminó: solo entonces se juzga el volumen. */
  closed: boolean;
  deload: boolean;
  days: { done: number; total: number };
  sets: { done: number; total: number };
  volume: MuscleVolume[];
  records: RecordHit[];
  stalls: Stall[];
  skips: SkipCount[];
  actions: Action[];
}

const variantOf = (s: Session) => s.variant ?? 0;
const exOf = (s: Session) => {
  const base = exerciseById(s.exerciseId);
  return base ? withVariant(base, variantOf(s)) : null;
};

/** Marca de una sesión en `unit`: 1RM estimado, o reps si es con peso corporal sin carga. */
function mark(s: Session, unit: Unit) {
  const equip = exOf(s)?.equip ?? 'machine';
  const bar = liftedBar(equip, unit);
  const loaded = s.sets.some((x) => x.w > 0) || bar > 0;
  if (!loaded) return { loaded, value: Math.max(...s.sets.map((x) => x.reps)) };
  const same = { ...s, unit, sets: s.sets.map((x) => ({ ...x, w: toUnit(x.w, s.unit, unit, equip) })) };
  return { loaded, value: bestE1rm(same, bar) };
}

/** Sesiones por ejercicio y variante, de la más reciente a la más antigua (sin FST-7). */
function groups(sessions: Session[]) {
  const map = new Map<string, Session[]>();
  for (const s of sessions) {
    if (s.fst7 || !s.sets.length) continue;
    const key = `${s.exerciseId}#${variantOf(s)}`;
    map.set(key, [...(map.get(key) ?? []), s]);
  }
  for (const list of map.values()) list.sort((a, b) => b.date.localeCompare(a.date) || b.ts - a.ts);
  return [...map.values()];
}

export function recordsIn(sessions: Session[], from: string, to: string): RecordHit[] {
  const out: RecordHit[] = [];
  for (const list of groups(sessions)) {
    const week = list.filter((s) => s.date >= from && s.date <= to);
    const before = list.filter((s) => s.date < from);
    if (!week.length || !before.length) continue;
    const unit = week[0].unit;
    const mine = week.map((s) => mark(s, unit));
    const old = before.map((s) => mark(s, unit));
    if (mine.some((m) => !m.loaded) || old.some((m) => !m.loaded)) continue;
    const best = Math.max(...mine.map((m) => m.value));
    const prev = Math.max(...old.map((m) => m.value));
    if (best > prev + 0.05) out.push({ exerciseId: week[0].exerciseId, name: exOf(week[0])?.name ?? week[0].exerciseId, unit, e1rm: Math.round(best * 10) / 10, gain: Math.round((best - prev) * 10) / 10 });
  }
  return out.sort((a, b) => b.gain / b.e1rm - a.gain / a.e1rm);
}

/** Variantes cuyas últimas 3 sesiones de trabajo no superan a la primera de ellas. */
export function stallsAt(sessions: Session[], to: string, first: string | null): Stall[] {
  const out: Stall[] = [];
  for (const all of groups(sessions.filter((s) => s.date <= to))) {
    const list = workingHistory(all, first).slice(0, STALL_SESSIONS);
    if (list.length < STALL_SESSIONS || daysBetween(parseIso(list[0].date), parseIso(to)) > STALL_RECENT_DAYS) continue;
    const marks = list.map((s) => mark(s, list[0].unit));
    if (marks.some((m) => m.loaded !== marks[0].loaded)) continue;
    const base = marks[STALL_SESSIONS - 1].value;
    // Más peso con menos reps puede empatar el 1RM y aun así ser avance: medio punto porcentual de margen.
    if (Math.max(...marks.slice(0, -1).map((m) => m.value)) > base * 1.005) continue;
    out.push({ exerciseId: list[0].exerciseId, name: exOf(list[0])?.name ?? list[0].exerciseId, sessions: STALL_SESSIONS, since: list[STALL_SESSIONS - 1].date });
  }
  return out;
}

/** Ejercicios saltados 2 o más veces en las 4 semanas que terminan en `to`. */
export function skipsAt(skips: Skips, sessions: Session[], to: string): SkipCount[] {
  const logged = new Set(sessions.map((s) => `${s.date}#${s.exerciseId}`));
  const byEx = new Map<string, string[]>();
  for (const [date, list] of Object.entries(skips)) {
    const age = daysBetween(parseIso(date), parseIso(to));
    if (age < 0 || age >= SKIP_DAYS) continue;
    // Si al final sí se registró ese día, no cuenta.
    for (const [id, reason] of Object.entries(list)) if (!logged.has(`${date}#${id}`)) byEx.set(id, [...(byEx.get(id) ?? []), reason]);
  }
  return [...byEx.entries()]
    .filter(([, reasons]) => reasons.length >= 2)
    .map(([id, reasons]) => {
      const count = (r: string) => reasons.filter((x) => x === r).length;
      const reason = [...new Set(reasons)].sort((a, b) => count(b) - count(a))[0];
      return { exerciseId: id, name: exerciseById(id)?.name ?? id, times: reasons.length, reason };
    })
    .sort((a, b) => b.times - a.times);
}

const PAIN = 'Molestia o dolor';

function actionsFor(r: Omit<WeekReport, 'actions'>, painful: SkipCount[]): Action[] {
  const out: Action[] = [];
  for (const s of painful)
    out.push({ kind: 'dolor', title: `Cuida: ${s.name}`, detail: `Lo saltaste ${s.times} veces en 4 semanas, con molestia. Prueba otra variante con menos peso y, si sigue doliendo, consulta a un profesional.` });
  // Varios a la vez apuntan a la recuperación, no a cada ejercicio: un solo consejo.
  const [stall, ...others] = r.stalls;
  if (stall)
    out.push(
      others.length
        ? { kind: 'estancado', title: `${r.stalls.length} ejercicios sin avanzar`, detail: `${r.stalls.slice(0, 3).map((s) => s.name).join(', ')}${r.stalls.length > 3 ? ' y más' : ''}. Revisa primero sueño, comida y descansos; si sigue igual, quita las técnicas de intensidad y luego una serie.` }
        : { kind: 'estancado', title: `Destraba: ${stall.name}`, detail: `${stall.sessions} sesiones sin mejorar. Revisa sueño y descansos; si sigue igual, quita la técnica de intensidad y luego una serie.` },
    );
  for (const s of r.skips.filter((x) => !painful.includes(x)))
    out.push({
      kind: 'saltado',
      title: `Asegura: ${s.name}`,
      detail: `Saltado ${s.times} veces en 4 semanas (${s.reason.toLowerCase()}). ${s.reason === 'Máquina ocupada' ? 'Si está ocupada, cambia a otra variante en lugar de saltarlo.' : s.reason === 'Sin tiempo' ? 'Aparta más tiempo ese día o recorta los descansos de los aislamientos.' : 'Cambia de variante si puedes.'}`,
    });
  if (r.closed) {
    const low = r.volume.filter((v) => v.target > 0 && v.done < v.target * LOW_VOLUME).sort((a, b) => a.done / a.target - b.done / b.target)[0];
    if (low) out.push({ kind: 'volumen', title: `Completa: ${low.muscle.toLowerCase()}`, detail: `Hiciste ${low.done} de ${low.target} series directas. No las juntes en un día: basta con cumplir las de la próxima semana.` });
  }
  if (!out.length && r.sets.done > 0)
    out.push({ kind: 'bien', title: 'Sigue igual', detail: r.closed ? 'Sin estancamientos ni ejercicios que saltes seguido.' : 'Sin alertas hasta ahora. El volumen se evalúa al cerrar la semana.' });
  return out.slice(0, 3);
}

export interface ReportInput {
  sessions: Session[];
  skips: Skips;
  program: ProgramId;
  first: string | null;
  today: Date;
  /** Semanas hacia atrás (0 = la actual). */
  offset?: number;
}

export function weekReport({ sessions, skips, program, first, today, offset = 0 }: ReportInput): WeekReport {
  const dates = weekOf(today, offset);
  const [from, to] = [dates[0], dates[6]];
  const { deload } = blockInfo(first, parseIso(from));
  const inWeek = sessions.filter((s) => s.date >= from && s.date <= to);
  const plan = daysOf(program);
  const base = {
    from,
    to,
    closed: isoDate(today) > to,
    deload,
    days: { done: new Set(inWeek.map((s) => s.date)).size, total: plan.length },
    sets: { done: inWeek.reduce((n, s) => n + s.sets.length, 0), total: plan.flatMap((d) => d.exercises).reduce((n, e) => n + targetSets(e, { deload }), 0) },
    volume: weekVolume(sessions, dates, program, deload),
    // En descarga no se buscan récords ni estancamientos: se entrena ligero a propósito.
    records: deload ? [] : recordsIn(sessions, from, to),
    stalls: deload ? [] : stallsAt(sessions, to, first),
    skips: skipsAt(skips, sessions, to),
  };
  return { ...base, actions: actionsFor(base, base.skips.filter((s) => s.reason === PAIN)) };
}
