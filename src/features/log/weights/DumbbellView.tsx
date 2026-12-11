import { useEffect, useRef } from 'react';
import { animate, motion } from 'motion/react';
import { fmtWeight, type Unit } from '@/lib/progression';
import { DUMBBELL_BOX, dropMotion, dropPath, dumbbellColor, dumbbellRack, dumbbellShape } from '@/lib/equipment';
import { prefersReducedMotion } from '@/hooks/useAnime';
import { cn } from '@/lib/utils';
import { inkOn } from '@/lib/theme';

const { w: W, h: H, floor: FLOOR } = DUMBBELL_BOX;

/**
 * Mancuerna que crece y cambia de color según el peso que agarras (misma escala que los discos).
 * Al cambiar de peso cae al piso dentro del recuadro: la ligera rebota, la pesada cae en seco, sacude el piso y levanta polvo.
 * Debajo, el rack con el color de cada una. El peso es por mancuerna.
 */
export default function DumbbellView({ weight, unit, onChange }: { weight: number; unit: Unit; onChange: (w: number) => void }) {
  const rack = dumbbellRack(unit);
  const { share, headH, headW, mid, height } = dumbbellShape(weight, unit);
  const rail = useRef<HTMLDivElement>(null);
  const color = weight > 0 ? dumbbellColor(weight, unit) : '#2b2b30';

  // Lleva a la vista la mancuerna elegida en el rack.
  useEffect(() => {
    // Solo desplaza el rack en horizontal (scrollIntoView movería también el cajón).
    const box = rail.current;
    const el = box?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (box && el) box.scrollTo({ left: el.offsetLeft - box.clientWidth / 2 + el.clientWidth / 2, behavior: 'smooth' });
  }, [weight, unit]);

  // La caída. Se escribe directo en el dibujo: un toque nuevo cancela la anterior y empieza de nuevo.
  const body = useRef<SVGGElement>(null);
  const heads = useRef<SVGGElement>(null);
  const floor = useRef<SVGGElement>(null);
  const dust = useRef<SVGGElement>(null);
  useEffect(() => {
    const el = body.current;
    if (!el || weight <= 0 || prefersReducedMotion()) return;
    const m = dropMotion(share);
    const path = dropPath(height, m);
    const move = (target: SVGGElement | null, x: number, y: number) => target?.setAttribute('transform', `translate(${x} ${y})`);
    const squash = (k: number) => heads.current?.setAttribute('transform', `translate(0 ${FLOOR * k}) scale(1 ${1 - k})`);
    const runs: { stop: () => void }[] = [];
    const impact = () => {
      navigator.vibrate?.(m.buzz);
      runs.push(animate(m.squash, 0, { duration: 0.22, ease: 'easeOut', onUpdate: squash }));
      if (m.shake) runs.push(animate(0, [m.shake, -m.shake * 0.6, m.shake * 0.3, 0], { duration: 0.28, onUpdate: (y) => move(floor.current, 0, y) }));
      if (m.dust)
        runs.push(
          animate(0, 1, {
            duration: 0.55,
            ease: 'easeOut',
            onUpdate: (t) => {
              dust.current?.setAttribute('opacity', String(m.dust * (1 - t) * 0.8));
              [...(dust.current?.children ?? [])].forEach((c, i) => {
                const side = i % 2 ? 1 : -1;
                c.setAttribute('transform', `translate(${side * t * (10 + i * 3)} ${-t * (4 + (i % 3) * 5)})`);
              });
            },
          }),
        );
    };
    // El golpe va con el contacto, no con un reloj aparte: es cuando llega al piso o ya empezó a rebotar.
    let last = -height;
    let landed = false;
    runs.push(
      animate(path.y[0], path.y, {
        duration: path.duration,
        times: path.times,
        ease: path.ease,
        onUpdate: (y) => {
          move(el, 0, Math.min(0, y));
          if (!landed && (y >= -0.5 || y < last)) {
            landed = true;
            impact();
          }
          last = y;
        },
      }),
    );
    return () => {
      runs.forEach((r) => r.stop());
      move(el, 0, 0);
      move(floor.current, 0, 0);
      squash(0);
      dust.current?.setAttribute('opacity', '0');
    };
    // Solo al cambiar de peso; el resto sale de él.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weight, unit]);

  // Crece con un resorte; al cambiar a una más chica se reduce de golpe, para que la grande no se salga por arriba.
  const size = useRef(headH);
  const grows = headH >= size.current;
  useEffect(() => {
    size.current = headH;
  }, [headH]);
  const spring = grows ? ({ type: 'spring', stiffness: 420, damping: 34 } as const) : ({ duration: 0 } as const);
  const head = (side: -1 | 1) => (
    <motion.rect
      initial={false}
      animate={{ attrX: side < 0 ? W / 2 - 48 - headW : W / 2 + 48, attrY: FLOOR - headH, width: headW, height: headH, fill: color }}
      transition={{ ...spring, fill: { duration: 0.35 } }}
      rx={6}
      stroke="rgb(255 255 255 / 0.35)"
      strokeWidth={1.5}
    />
  );

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full overflow-hidden" role="img" aria-label={`Mancuerna de ${fmtWeight(weight)} ${unit}`}>
        {/* Piso de hule */}
        <g ref={floor}>
          <rect x={22} y={FLOOR} width={W - 44} height={7} rx={3.5} fill="var(--surface-2)" stroke="rgb(255 255 255 / 0.1)" />
          <motion.ellipse cx={W / 2} cy={FLOOR + 3} rx={48 + headW} ry={4} initial={false} animate={{ fill: color, opacity: weight > 0 ? 0.35 : 0 }} transition={{ duration: 0.35 }} style={{ filter: 'blur(4px)' }} />
        </g>
        <g ref={dust} opacity={0} aria-hidden="true">
          {Array.from({ length: 8 }, (_, i) => (
            <g key={i}>
              <circle cx={W / 2 + (i % 2 ? 1 : -1) * (52 + headW * 0.6 + i * 2)} cy={FLOOR - 3} r={2.2 + (i % 3)} fill="var(--muted-foreground)" />
            </g>
          ))}
        </g>
        <g ref={body}>
          <g ref={heads}>
            <motion.g initial={false} animate={{ y: mid }} transition={spring}>
              <rect x={W / 2 - 52} y={-5} width={104} height={10} rx={5} fill="#8d8f94" />
              {Array.from({ length: 10 }, (_, i) => (
                <line key={i} x1={W / 2 - 25 + i * 5.5} x2={W / 2 - 25 + i * 5.5} y1={-5} y2={5} stroke="#5d5f64" strokeWidth={1} />
              ))}
              <text x={W / 2} y={-12} textAnchor="middle" fontSize={20} fontWeight={800} fill="var(--foreground)" className="tabular">
                {fmtWeight(weight)}
              </text>
            </motion.g>
            {head(-1)}
            {head(1)}
          </g>
        </g>
      </svg>
      <p className="text-center text-[12.5px] text-muted-foreground">{unit} por mancuerna</p>

      <div ref={rail} className="no-scrollbar mt-2 flex snap-x gap-2 overflow-x-auto px-3 pb-1 [mask-image:linear-gradient(to_right,transparent,black_14px,black_calc(100%-14px),transparent)]" role="group" aria-label="Rack de mancuernas">
        {rack.map((w) => {
          const on = Math.abs(w - weight) < 1e-6;
          const c = dumbbellColor(w, unit);
          return (
            <button
              key={w}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(w)}
              style={on ? { background: c, color: inkOn(c), borderColor: c } : { boxShadow: `inset 0 -3px 0 ${c}` }}
              className={cn(
                'tabular h-11 min-w-13 shrink-0 snap-center overflow-hidden rounded-xl border px-2 text-[15px] font-semibold transition active:scale-95',
                !on && 'bg-surface text-muted-foreground',
              )}
            >
              {fmtWeight(w)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
