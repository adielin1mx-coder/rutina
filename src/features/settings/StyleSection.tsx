import { useEffect, useState } from 'react';
import { Check, Pencil, Play, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Emblem } from '@/components/emblemas';
import { StyleBackdrop } from '@/components/StyleArt';
import { Switch } from '@/components/ui/switch';
import { ESTILOS, STYLE_IDS, type StyleId, type Tones } from '@/data/estilos';
import { prefersReducedMotion } from '@/hooks/useAnime';
import { unlockAudio } from '@/lib/beep';
import { playFx } from '@/lib/fx';
import { cn } from '@/lib/utils';
import { applySavedStyle, DEFAULT_PREFS, deleteStyle, FX_LEVELS, inkOn, MAX_SAVED, renameStyle, resetTones, sameTones, saveStyle, setPrefs, setTone, STYLE_NAME_MAX, TYPE_LABEL, toneVars, tonesOf, typeVars, usePrefs, type FxLevel, type SavedStyle, type Tone } from '@/lib/theme';

const TONES: Tone[] = ['hyp', 'str', 'rec'];
const TONE_LABEL: Record<Tone, string> = {
  hyp: 'Días de hipertrofia (L, M, X)',
  str: 'Días de fuerza (J, V)',
  rec: 'Recomendaciones opcionales',
};
const input = 'h-11 w-full rounded-xl border border-input bg-background px-3 text-[14px] outline-none focus:border-neon';

const FX_LABEL: Record<FxLevel, string> = { full: 'Completos', moments: 'Solo momentos', off: 'Apagados' };

/** Ajustes › Estilo: galería, estilos propios, colores y nombre. */
export function StyleSection() {
  const prefs = usePrefs();
  const tones = tonesOf(prefs);
  const { presets, tones: factory } = ESTILOS[prefs.style];
  const [name, setName] = useState(prefs.name);

  // Importar un respaldo cambia el nombre desde afuera.
  useEffect(() => setName(prefs.name), [prefs.name]);

  // Las miniaturas se ven con su fuente real.
  useEffect(() => {
    for (const id of STYLE_IDS) void ESTILOS[id].loadFont().catch(() => undefined);
  }, []);

  return (
    <section className="grain space-y-6 rounded-2xl border bg-surface p-5">
      <div>
        <h2 className="font-display text-3xl font-black">Estilo</h2>
        <p className="mt-1 text-[14px] text-muted-foreground">Cambia toda la app al momento. Cada estilo recuerda sus colores. Los de series son un homenaje de fan, sin afiliación con sus autores.</p>
      </div>

      <div role="radiogroup" aria-label="Estilo de la app" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {STYLE_IDS.map((id) => (
          <button key={id} role="radio" aria-checked={prefs.style === id} onClick={() => setPrefs({ style: id })} className="self-start rounded-2xl text-left">
            <Thumb style={id} tones={tonesOf(prefs, id)} active={prefs.style === id} />
            <span className="mt-2 block text-[15px] font-semibold">{ESTILOS[id].name}</span>
            <span className="block text-[12.5px] leading-snug text-muted-foreground">{ESTILOS[id].desc}</span>
          </button>
        ))}
      </div>

      <Effects />

      <MyStyles />

      <div className="space-y-4">
        <h3 className="text-[15px] font-semibold">Colores de {ESTILOS[prefs.style].name}</h3>
        {TONES.map((t) => (
          <div key={t}>
            <p className="text-[12.5px] font-semibold text-muted-foreground">{TONE_LABEL[t]}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {presets.map((c) => (
                <button
                  key={c}
                  onClick={() => setTone(t, c)}
                  aria-label={`Color ${c}`}
                  aria-pressed={tones[t] === c}
                  className="grid size-9 place-items-center rounded-full border-2 border-transparent transition-transform active:scale-90 aria-pressed:border-foreground"
                  style={{ background: c }}
                >
                  {tones[t] === c && <Check className="size-4" style={{ color: inkOn(c, prefs.style) }} strokeWidth={3} />}
                </button>
              ))}
              <label className="relative grid size-9 cursor-pointer place-items-center overflow-hidden rounded-full border-2 border-dashed border-foreground/40" title="Color libre">
                <span
                  className="absolute inset-1 rounded-full"
                  style={{ background: presets.includes(tones[t]) ? 'conic-gradient(red, yellow, lime, cyan, blue, magenta, red)' : tones[t] }}
                />
                <input type="color" aria-label={`Color libre: ${TONE_LABEL[t]}`} value={tones[t]} onChange={(e) => setTone(t, e.target.value)} className="absolute inset-0 cursor-pointer opacity-0" />
              </label>
            </div>
          </div>
        ))}
        <div className="grid grid-cols-3 gap-2">
          {TONES.map((t) => (
            <div key={t} style={typeVars(t)} className="relative flex min-w-0 flex-col items-start gap-1 overflow-hidden rounded-xl border border-(--c)/40 bg-surface-2 p-3">
              <span className="font-display text-3xl leading-none font-black text-(--c)">{t === 'hyp' ? 'L' : t === 'str' ? 'J' : '+1'}</span>
              <span className="max-w-full truncate rounded-md bg-(--c) px-1.5 py-0.5 text-[10px] font-bold text-(--c-ink)">{t === 'rec' ? 'Recomendado' : TYPE_LABEL[t].long}</span>
              <span className="absolute inset-x-0 bottom-0 h-[3px] bg-(--c)" />
            </div>
          ))}
        </div>
        {!sameTones(tones, factory) && (
          <button onClick={resetTones} className="inline-flex h-11 items-center gap-2 rounded-xl border px-4 text-[14px] font-semibold text-muted-foreground">
            <RotateCcw className="size-4" /> Restablecer colores
          </button>
        )}
      </div>

      <label className="block">
        <span className="text-[12.5px] font-semibold text-muted-foreground">Tu nombre</span>
        <input value={name} maxLength={24} onChange={(e) => setName(e.target.value)} onBlur={() => setPrefs({ name: name.trim() || DEFAULT_PREFS.name })} className={cn(input, 'mt-1')} />
        <span className="mt-1 block text-[12.5px] text-muted-foreground">Aparece en la bienvenida: “Bienvenido, {prefs.name}”.</span>
      </label>

      <label className="flex items-center justify-between gap-3 rounded-xl border bg-surface-2 p-3">
        <span>
          <span className="block text-[14.5px] font-semibold">Mostrar recomendaciones</span>
          <span className="text-[12.5px] text-muted-foreground">Ejercicios opcionales al final de cada día, con su conteo.</span>
        </span>
        <Switch checked={prefs.showRecs} onCheckedChange={(v) => setPrefs({ showRecs: v })} />
      </label>
    </section>
  );
}

/** Cuánto se anima el estilo, su sonido y una prueba sin tener que entrenar. */
function Effects() {
  const { style, fx, fxSound } = usePrefs();
  if (style === 'gimnasio') return <p className="text-[12.5px] text-muted-foreground">Gimnasio no lleva efectos. Los estilos de series tienen fondo vivo y animaciones propias.</p>;
  const still = prefersReducedMotion();
  return (
    <div className="space-y-3">
      <h3 className="text-[15px] font-semibold">Efectos de {ESTILOS[style].name}</h3>
      <div role="radiogroup" aria-label="Efectos del estilo" className="grid grid-cols-3 gap-1 rounded-xl border bg-surface-2 p-1">
        {FX_LEVELS.map((level) => (
          <button key={level} role="radio" aria-checked={fx === level} onClick={() => setPrefs({ fx: level })} className="min-h-11 rounded-lg px-1 text-[13.5px] font-semibold text-muted-foreground aria-checked:bg-neon aria-checked:text-(--neon-ink)">
            {FX_LABEL[level]}
          </button>
        ))}
      </div>
      <p className="text-[12.5px] text-muted-foreground">
        {still ? 'Tu dispositivo pide menos movimiento, así que los efectos no se muestran.' : '“Solo momentos” quita el fondo vivo y gasta menos batería. Las escenas completas se saltan con un toque.'}
      </p>
      <label className="flex items-center justify-between gap-3 rounded-xl border bg-surface-2 p-3">
        <span>
          <span className="block text-[14.5px] font-semibold">Sonido de efectos</span>
          <span className="text-[12.5px] text-muted-foreground">El aviso del descanso suena siempre, aparte de este ajuste.</span>
        </span>
        <Switch checked={fxSound} onCheckedChange={(v) => setPrefs({ fxSound: v })} />
      </label>
      <button
        disabled={fx === 'off' || still}
        onClick={() => {
          unlockAudio();
          playFx('record');
        }}
        className="inline-flex min-h-11 items-center gap-2 rounded-xl border bg-surface-2 px-4 text-[14px] font-semibold disabled:opacity-50"
      >
        <Play className="size-4" /> Ver efecto
      </button>
    </div>
  );
}

/** Pantalla en miniatura con las variables, la fuente y el fondo reales del estilo. */
function Thumb({ style, tones, active }: { style: StyleId; tones: Tones; active: boolean }) {
  return (
    <span
      data-style={style}
      aria-hidden
      style={toneVars(tones, style)}
      className={cn('relative isolate block h-36 overflow-hidden rounded-xl border-2 bg-background p-2.5 text-foreground transition', active && 'outline-2 outline-offset-2 outline-(--neon)')}
    >
      <StyleBackdrop style={style} preview />
      <Emblem style={style} className="absolute top-11 right-2.5 size-10" />
      <span className="relative flex h-full flex-col">
        <span className="font-display text-[30px] leading-none font-black uppercase">Empuje</span>
        <span className="mt-1 w-fit rounded-md bg-(--hyp) px-1.5 py-0.5 text-[9px] font-bold text-(--hyp-ink)">Hipertrofia</span>
        <span className="mt-auto block rounded-md border bg-surface p-1.5">
          <span className="block h-1.5 overflow-hidden rounded-full bg-surface-2">
            <span className="block h-full w-2/3 bg-(--str)" />
          </span>
          <span className="mt-1.5 flex h-4 items-center justify-center rounded-md bg-neon text-[9px] font-bold text-(--neon-ink)">Iniciar</span>
        </span>
      </span>
      {active && (
        <span className="absolute top-2 right-2 grid size-6 place-items-center rounded-full bg-neon text-(--neon-ink)">
          <Check className="size-3.5" strokeWidth={3.5} />
        </span>
      )}
    </span>
  );
}

function MyStyles() {
  const prefs = usePrefs();
  const [naming, setNaming] = useState<string | null>(null);
  const [editing, setEditing] = useState<{ id: string; name: string } | null>(null);
  const full = prefs.saved.length >= MAX_SAVED;
  const isActive = (s: SavedStyle) => prefs.style === s.base && sameTones(tonesOf(prefs), s.tones);

  const save = () => {
    if (!naming?.trim()) return;
    if (saveStyle(naming)) toast.success('Estilo guardado');
    setNaming(null);
  };
  const remove = (s: SavedStyle) => {
    const before = prefs.saved;
    deleteStyle(s.id);
    toast(`Borraste “${s.name}”`, { action: { label: 'Deshacer', onClick: () => setPrefs({ saved: before }) } });
  };

  return (
    <div className="space-y-3">
      <h3 className="text-[15px] font-semibold">Mis estilos</h3>
      {prefs.saved.length > 0 && (
        <ul className="space-y-2">
          {prefs.saved.map((s) => (
            <li key={s.id} className="flex items-center gap-1 rounded-xl border bg-surface-2 p-1.5">
              {editing?.id === s.id ? (
                <form
                  className="flex min-w-0 flex-1 gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    renameStyle(s.id, editing.name);
                    setEditing(null);
                  }}
                >
                  <input autoFocus aria-label="Nombre del estilo" value={editing.name} maxLength={STYLE_NAME_MAX} onChange={(e) => setEditing({ id: s.id, name: e.target.value })} className={cn(input, 'min-w-0')} />
                  <button className="h-11 rounded-xl bg-neon px-4 text-[14px] font-semibold text-(--neon-ink)">Listo</button>
                </form>
              ) : (
                <>
                  <button onClick={() => applySavedStyle(s)} aria-pressed={isActive(s)} className="flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-lg px-2 text-left">
                    <span className="flex -space-x-1.5">
                      {[ESTILOS[s.base].background, s.tones.hyp, s.tones.str, s.tones.rec].map((c, i) => (
                        <span key={i} className="size-5 rounded-full border border-foreground/30" style={{ background: c }} />
                      ))}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-[14.5px] font-semibold">{s.name}</span>
                      <span className="block text-[12px] text-muted-foreground">{ESTILOS[s.base].name}{isActive(s) && ', en uso'}</span>
                    </span>
                  </button>
                  <button onClick={() => setEditing({ id: s.id, name: s.name })} aria-label={`Renombrar ${s.name}`} className="grid size-11 shrink-0 place-items-center text-muted-foreground">
                    <Pencil className="size-4" />
                  </button>
                  <button onClick={() => remove(s)} aria-label={`Borrar ${s.name}`} className="grid size-11 shrink-0 place-items-center text-muted-foreground hover:text-destructive">
                    <Trash2 className="size-4" />
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
      {naming !== null ? (
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
        >
          <input autoFocus aria-label="Nombre del estilo nuevo" placeholder="Nombre del estilo" value={naming} maxLength={STYLE_NAME_MAX} onChange={(e) => setNaming(e.target.value)} className={cn(input, 'min-w-0')} />
          <button disabled={!naming.trim()} className="h-11 rounded-xl bg-neon px-4 text-[14px] font-semibold text-(--neon-ink) disabled:opacity-40">
            Guardar
          </button>
        </form>
      ) : (
        <button onClick={() => setNaming('')} disabled={full} className="inline-flex min-h-11 items-center gap-2 rounded-xl border bg-surface-2 px-4 text-[14px] font-semibold disabled:opacity-50">
          <Plus className="size-4" /> {full ? `Ya tienes ${MAX_SAVED}: borra uno para guardar otro` : 'Guardar como mi estilo'}
        </button>
      )}
    </div>
  );
}
