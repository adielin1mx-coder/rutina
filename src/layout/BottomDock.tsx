import { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { animate } from 'animejs';
import { Check, Moon, Play, RotateCcw, Trophy } from 'lucide-react';
import { ProgressRing } from '@/components/ProgressRing';
import { dayFor, nextSession, WEEK } from '@/data/schedule';
import { useStartWorkout, type StartState } from '@/hooks/useStartWorkout';
import { useProgram } from '@/lib/program';
import { prefersReducedMotion } from '@/hooks/useAnime';
import { useHideOnScroll } from '@/hooks/useScrollDirection';
import { useReadyCount } from '@/hooks/useReadyCount';
import { typeOf, typeVars } from '@/lib/theme';
import { cn } from '@/lib/utils';
import type { Block } from '@/hooks/useBlock';
import { DOCK_LEFT, DOCK_RIGHT, VIEWS, type ViewId } from './views';

const haptic = () => navigator.vibrate?.(8);

/**
 * Dock flotante con botón central: sobresale con el color del tipo de día y un anillo con el avance.
 * Desde otra vista lleva a Hoy; estando en Hoy, inicia el entrenamiento (o lo continúa). Las demás pestañas comparten un indicador líquido.
 * Se esconde al bajar y vuelve al subir; en Hoy se queda, porque ahí es el botón de iniciar.
 */
export function BottomDock({
  view,
  onChange,
  today,
  progress,
  block,
  onOpenDay,
}: {
  view: ViewId;
  onChange: (v: ViewId) => void;
  today: Date;
  progress: number;
  block: Block;
  onOpenDay: (weekday: number) => void;
}) {
  const program = useProgram();
  const ready = useReadyCount(block);
  const wd = today.getDay();
  const day = dayFor(wd, program);
  const hidden = useHideOnScroll() && view !== 'hoy';
  const start = useStartWorkout(day, today);
  const go = (v: ViewId) => {
    haptic();
    onChange(v);
  };

  const center = () => {
    if (view !== 'hoy') return go('hoy');
    haptic();
    if (day) start.press();
    else onOpenDay(nextSession(wd, program).weekday);
  };

  return (
    <nav
      aria-label="Secciones"
      style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 12px)', ...typeVars(day ? typeOf(day) : null) }}
      className={cn(
        'fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
        hidden && 'translate-y-[calc(100%+60px)]',
      )}
    >
      <div className="relative w-full max-w-md">
        {/* Cápsula de vidrio con borde degradado */}
        <div className="absolute inset-x-0 bottom-0 h-[68px] rounded-[28px] bg-gradient-to-b from-white/15 to-white/[0.03] p-px shadow-[0_24px_60px_-12px_rgb(0_0_0/0.9)]">
          <div className="size-full rounded-[27px] bg-[#111113]/85 backdrop-blur-2xl" />
        </div>

        <div className="relative grid h-[68px] grid-cols-5 items-center px-1.5">
          {DOCK_LEFT.map((id) => (
            <Tab key={id} id={id} active={view === id} onClick={() => go(id)} badge={id === 'progreso' ? ready : 0} />
          ))}
          <CenterButton active={view === 'hoy'} onClick={center} letter={WEEK[wd].short} rest={!day} progress={progress} start={start.state} />
          {DOCK_RIGHT.map((id) => (
            <Tab key={id} id={id} active={view === id} onClick={() => go(id)} />
          ))}
        </div>
      </div>
      {start.dialog}
    </nav>
  );
}

function Tab({ id, active, onClick, badge = 0 }: { id: ViewId; active: boolean; onClick: () => void; badge?: number }) {
  const { label, icon: Icon } = VIEWS.find((v) => v.id === id)!;
  const icon = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!active || !icon.current || prefersReducedMotion()) return;
    const a = animate(icon.current, { translateY: [0, -5, 0], scale: [1, 1.18, 1], duration: 520, ease: 'outElastic(1, .6)' });
    return () => void a.revert();
  }, [active]);

  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      aria-label={label}
      className="relative mx-auto flex h-[54px] w-full max-w-[76px] flex-col items-center justify-center rounded-[20px]"
    >
      {active && (
        <motion.span
          layoutId="dock-pill"
          className="absolute inset-0 rounded-[20px] bg-white/[0.07] ring-1 ring-white/10"
          transition={{ type: 'spring', stiffness: 420, damping: 32, mass: 0.8 }}
        >
          <span className="absolute inset-x-5 -bottom-px h-[2px] rounded-full bg-(--c) shadow-[0_0_10px_var(--c)]" />
        </motion.span>
      )}
      <span ref={icon} className="relative">
        <Icon className={cn('size-[22px] transition-colors', active ? 'text-foreground' : 'text-muted-foreground')} strokeWidth={active ? 2.3 : 1.8} />
        {badge > 0 && (
          <span className="absolute -top-1.5 -right-2.5 grid h-4 min-w-4 place-items-center rounded-full bg-ok px-1 text-[10px] font-black text-background shadow-[0_0_10px_var(--ok)]">
            {badge}
          </span>
        )}
      </span>
      <span
        className={cn(
          'relative mt-0.5 text-[10.5px] font-semibold transition-all duration-200',
          active ? 'text-foreground opacity-100' : 'h-0 opacity-0',
        )}
      >
        {label}
      </span>
    </button>
  );
}

const START: Record<StartState, { icon: typeof Play; text: string; label: string }> = {
  start: { icon: Play, text: 'Iniciar', label: 'Iniciar entrenamiento' },
  resume: { icon: RotateCcw, text: 'Continuar', label: 'Continuar entrenamiento' },
  summary: { icon: Trophy, text: 'Resumen', label: 'Ver el resumen' },
};

function CenterButton({ active, onClick, letter, rest, progress, start }: { active: boolean; onClick: () => void; letter: string; rest: boolean; progress: number; start: StartState }) {
  const btn = useRef<HTMLButtonElement>(null);
  const complete = !rest && progress >= 1;
  const { icon: Icon, text, label } = START[start];
  const pct = `${Math.round(progress * 100)}% registrado`;
  useEffect(() => {
    if (!complete || !btn.current || prefersReducedMotion()) return;
    const a = animate(btn.current, { scale: [1, 1.12, 1], duration: 700, ease: 'outElastic(1, .5)' });
    return () => void a.revert();
  }, [complete]);

  return (
    <div className="relative flex justify-center">
      <button
        ref={btn}
        type="button"
        onClick={onClick}
        aria-current={active ? 'page' : undefined}
        aria-label={!active ? `Hoy, ${rest ? 'descanso' : pct}` : rest ? 'Ver la próxima sesión' : `${label}, ${pct}`}
        className="relative -mt-9 rounded-full transition-transform active:scale-95"
      >
        <span className={cn('absolute inset-1 rounded-full blur-xl transition-opacity', rest ? 'bg-foreground/10' : 'bg-(--c)/50', active ? 'opacity-100' : 'opacity-50')} />
        <ProgressRing value={rest ? 0 : progress} size={72} stroke={4} color="var(--c)" track="rgb(255 255 255 / 0.12)" className="rounded-full bg-[#111113]">
          <span
            className={cn(
              'grid size-[58px] place-items-center rounded-full border transition-colors',
              rest ? 'border-white/10 bg-surface-2' : active ? 'border-transparent bg-(--c) text-(--c-ink)' : 'border-(--c)/40 bg-(--c)/15 text-(--c)',
            )}
          >
            <span className="flex flex-col items-center leading-none">
              {active ? (
                rest ? <Moon className="size-6 text-muted-foreground" /> : <Icon className={cn('size-6', start === 'start' && 'fill-current')} strokeWidth={2.5} />
              ) : complete ? (
                <Check className="size-6" strokeWidth={3.5} />
              ) : (
                <span className={cn('font-display text-[26px] font-black', rest && 'text-muted-foreground')}>{letter}</span>
              )}
              <span className={cn('mt-0.5 text-[10.5px] font-bold', rest && 'text-muted-foreground')}>{!active ? 'Hoy' : rest ? 'Próxima' : text}</span>
            </span>
          </span>
        </ProgressRing>
      </button>
    </div>
  );
}
