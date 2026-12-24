import { useState } from 'react';
import { Download, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { buildBackup, parseBackup, withoutBar, type ReadBackup } from '@/lib/backup';
import { isoDate } from '@/lib/date';
import { exportProgramLog, importProgramLog } from '@/lib/program';
import { importBackup, useStore } from '@/lib/store';
import { exportPrefs, importPrefs } from '@/lib/theme';
import { importSkips, skipLog } from '@/lib/workout';

/** Ajustes › Respaldo: exporta todo a un archivo y lo vuelve a unir con lo que hay. */
export function BackupSection() {
  const sessions = useStore((s) => s.sessions);
  const meals = useStore((s) => s.meals);
  const units = useStore((s) => s.units);
  const fst7 = useStore((s) => s.fst7);
  // Respaldo viejo con pesos de barra: se pregunta antes de importar.
  const [asking, setAsking] = useState<ReadBackup | null>(null);

  function exportJson() {
    const data = buildBackup({ sessions: Object.values(sessions), meals, units, fst7, prefs: exportPrefs(), program: exportProgramLog(), skips: skipLog() });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    a.download = `rutina-respaldo-${isoDate()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function apply(b: ReadBackup) {
    const changed = importBackup(b);
    if (b.prefs) importPrefs(b.prefs);
    if (b.program) importProgramLog(b.program);
    if (b.skips) importSkips(b.skips);
    setAsking(null);
    const same = b.sessions.length - changed;
    toast.success('Respaldo importado', {
      description: `${changed} sesiones nuevas o más recientes${same ? `; ${same} ya estaban al día` : ''}.${b.prefs ? ' También tus ajustes y estilos.' : ''}`,
    });
  }

  async function pick(input: HTMLInputElement) {
    const file = input.files?.[0];
    if (!file) return;
    try {
      const b = parseBackup(await file.text());
      if (b.oldBar) setAsking(b);
      else apply(b);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'No se pudo leer el archivo.');
    }
    input.value = ''; // permite elegir el mismo archivo otra vez
  }

  return (
    <section className="grain space-y-3 rounded-2xl border bg-surface p-5">
      <h2 className="font-display text-3xl font-black">Respaldo</h2>
      <p className="text-[14px] text-muted-foreground">
        {Object.keys(sessions).length} sesiones en este dispositivo. El archivo lleva sesiones, comidas, ajustes y estilos; no incluye la URL ni el token de tu hoja.
      </p>
      <div className="flex flex-wrap gap-2">
        <button onClick={exportJson} className="inline-flex h-11 items-center gap-2 rounded-xl border bg-surface-2 px-4 font-semibold">
          <Download className="size-4" /> Exportar
        </button>
        <label className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border bg-surface-2 px-4 font-semibold focus-within:ring-2 focus-within:ring-neon">
          <Upload className="size-4" /> Importar
          <input type="file" accept="application/json,.json" className="sr-only" onChange={(e) => void pick(e.currentTarget)} />
        </label>
      </div>
      {asking && (
        <div role="alertdialog" aria-label="Pesos con barra" className="space-y-3 rounded-xl border border-warn/50 bg-warn/10 p-4">
          <p className="font-semibold">Este respaldo es de una versión anterior</p>
          <p className="text-[14px]">
            Tiene {asking.oldBar} {asking.oldBar === 1 ? 'sesión' : 'sesiones'} con barra olímpica. ¿El peso anotado incluía la barra? Hoy se anotan solo los discos.
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            <button onClick={() => apply({ ...asking, sessions: withoutBar(asking.sessions, Date.now()) })} className="min-h-11 rounded-xl bg-foreground px-3 py-2 text-[14px] font-semibold text-background">
              Sí, resta la barra
            </button>
            <button onClick={() => apply(asking)} className="min-h-11 rounded-xl border bg-surface px-3 py-2 text-[14px] font-semibold">
              No, eran solo discos
            </button>
          </div>
          <button onClick={() => setAsking(null)} className="h-11 w-full text-[14px] text-muted-foreground">
            Cancelar
          </button>
        </div>
      )}
    </section>
  );
}
