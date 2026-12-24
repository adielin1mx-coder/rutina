import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { LoggerSkeleton, ViewSkeleton } from '@/components/Skeleton';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { Notices } from '@/components/Notices';
import { StyleBackdrop } from '@/components/StyleArt';
import { StyleFx } from '@/components/StyleFx';
import { Toaster } from '@/components/ui/sonner';
import { playFx } from '@/lib/fx';
import { exerciseById } from '@/data/catalog';
import type { Exercise } from '@/data/rutina';
import { LoggerContext } from '@/features/log/logger-context';
import { TodayView } from '@/features/today/TodayView';
import { dayFor } from '@/data/schedule';
import { isoDate } from '@/lib/date';
import { startSync, useStore } from '@/lib/store';
import { shouldWelcome, WelcomeSplash } from '@/features/welcome/WelcomeSplash';
import { useBlock } from '@/hooks/useBlock';
import { useToday } from '@/hooks/useToday';
import { BottomDock } from '@/layout/BottomDock';
import { TopBar } from '@/layout/TopBar';
import { VIEWS, type ViewId } from '@/layout/views';
import { currentWorkout, useWorkout } from '@/lib/workout';
import { beginWorkout } from '@/hooks/useStartWorkout';
import { useProgram } from '@/lib/program';

// Las vistas que no son "Hoy" ni "Semana" se descargan al abrirlas (Progreso trae Recharts).
const ProgressView = lazy(() => import('@/features/log/ProgressView').then((m) => ({ default: m.ProgressView })));
const MealsView = lazy(() => import('@/features/meals/MealsView').then((m) => ({ default: m.MealsView })));
const GuideView = lazy(() => import('@/features/guide/GuideView').then((m) => ({ default: m.GuideView })));
const SettingsView = lazy(() => import('@/features/settings/SettingsView').then((m) => ({ default: m.SettingsView })));
const WeekView = lazy(() => import('@/features/day/WeekView').then((m) => ({ default: m.WeekView })));
// El registrador (con sus selectores de peso) se descarga en un momento libre después de abrir la app.
const loadLogger = () => import('@/features/log/SetLogger');
const SetLogger = lazy(() => loadLogger().then((m) => ({ default: m.SetLogger })));
// El entrenamiento guiado se descarga al iniciar uno.
const WorkoutView = lazy(() => import('@/features/workout/WorkoutView'));
const fallback = <ViewSkeleton />;
const loggerFallback = (
  <div className="fixed inset-x-0 bottom-0 z-50 mx-auto max-h-[92dvh] w-full max-w-xl rounded-t-3xl border bg-popover">
    <LoggerSkeleton />
  </div>
);

// Se decide una sola vez al cargar (fuera de React para que StrictMode no lo consuma dos veces).
const WELCOME = shouldWelcome();

const VIEW_KEY = 'rutina.view';
const readView = (): ViewId => {
  const forced = new URLSearchParams(window.location.search).get('vista');
  if (forced && VIEWS.some((v) => v.id === forced)) return forced as ViewId;
  try {
    return (sessionStorage.getItem(VIEW_KEY) as ViewId) || 'hoy';
  } catch {
    return 'hoy';
  }
};

export default function App() {
  const today = useToday();
  const block = useBlock(today);
  const [view, setViewState] = useState<ViewId>(readView);
  const [selectedDay, setSelectedDay] = useState(() => today.getDay());
  // `?registrar=<id>` abre directamente el registrador de un ejercicio.
  const [logging, setLogging] = useState<Exercise | null>(
    () => exerciseById(new URLSearchParams(window.location.search).get('registrar') ?? '') ?? null,
  );

  const current = useRef(view);
  const setView = useCallback((v: ViewId) => {
    if (v !== current.current) playFx('view');
    current.current = v;
    setViewState(v);
    try {
      sessionStorage.setItem(VIEW_KEY, v);
    } catch {
      /* sin almacenamiento */
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const openDay = useCallback(
    (wd: number) => {
      setSelectedDay(wd);
      setView('semana');
    },
    [setView],
  );

  const [welcome, setWelcome] = useState(WELCOME);
  const endWelcome = useCallback(() => setWelcome(false), []);
  // La primera sincronización espera a que termine la bienvenida para no competir con su animación.
  useEffect(() => {
    if (welcome) return;
    startSync();
    // Precarga el registrador cuando el navegador esté libre: al tocar "Registrar" ya está listo.
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 1500));
    idle(() => void loadLogger());
  }, [welcome]);

  // El registrador se monta la primera vez que se abre y se queda (para su animación de cierre).
  const [loggerUsed, setLoggerUsed] = useState(() => logging !== null);
  useEffect(() => {
    if (logging) setLoggerUsed(true);
  }, [logging]);

  // Avance de la sesión de hoy para el anillo del dock.
  const sessions = useStore((s) => s.sessions);
  const program = useProgram();
  const progress = useMemo(() => {
    const day = dayFor(today.getDay(), program);
    if (!day) return 0;
    const date = isoDate(today);
    const logged = new Set(Object.values(sessions).filter((x) => x.date === date).map((x) => x.exerciseId));
    return day.exercises.filter((e) => logged.has(e.id)).length / day.exercises.length;
  }, [sessions, today, program]);

  const logger = useMemo(() => ({ open: setLogging }), []);

  // Entrenamiento guardado: solo el de hoy sigue vivo. `?entrenar` empieza el de hoy (para pruebas).
  const workout = useWorkout();
  useEffect(() => {
    currentWorkout(isoDate(today));
    const day = dayFor(today.getDay(), program);
    if (new URLSearchParams(window.location.search).has('entrenar') && day && !currentWorkout(isoDate(today))) beginWorkout(day, today, sessions);
    // Solo al abrir y al cambiar de día
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [today]);

  return (
    <MotionConfig reducedMotion="user">
    <LoggerContext.Provider value={logger}>
      <StyleBackdrop />
      <TopBar onSettings={() => setView('ajustes')} settingsActive={view === 'ajustes'} />
      <main className="pb-safe mx-auto max-w-3xl px-4 pt-5">
        <AnimatePresence mode="wait">
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <ErrorBoundary key={view} onReset={() => setView('hoy')}>
            {view === 'hoy' && <TodayView today={today} block={block} onOpenDay={openDay} onMeals={() => setView('comidas')} />}
            <Suspense fallback={fallback}>
              {view === 'semana' && <WeekView now={today} selected={selectedDay} onSelect={setSelectedDay} block={block} />}
              {view === 'progreso' && <ProgressView block={block} today={today} />}
              {view === 'comidas' && <MealsView today={today} />}
              {view === 'guia' && <GuideView />}
              {view === 'ajustes' && <SettingsView />}
            </Suspense>
            </ErrorBoundary>
          </motion.div>
        </AnimatePresence>
      </main>
      <BottomDock view={view} onChange={setView} today={today} progress={progress} block={block} onOpenDay={openDay} />
      {loggerUsed && (
        <Suspense fallback={logging ? loggerFallback : null}>
          <SetLogger ex={logging} block={block} today={today} onClose={() => setLogging(null)} />
        </Suspense>
      )}
      {workout?.open && (
        <Suspense fallback={<div className="fixed inset-0 z-50 bg-background p-4 pt-20"><ViewSkeleton /></div>}>
          <WorkoutView />
        </Suspense>
      )}
      <Notices />
      <StyleFx />
      <Toaster />
      {welcome && <WelcomeSplash today={today} onDone={endWelcome} />}
    </LoggerContext.Provider>
    </MotionConfig>
  );
}
