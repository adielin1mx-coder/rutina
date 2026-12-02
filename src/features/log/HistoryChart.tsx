import { CartesianGrid, Line, LineChart, XAxis, YAxis } from 'recharts';
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';
import { shortDate } from '@/lib/date';
import type { Equip } from '@/data/rutina';
import { bestE1rm, liftedBar, workingWeight, type Session } from '@/lib/progression';

const config = {
  w: { label: 'Peso levantado', color: 'var(--neon)' },
  e: { label: 'e1RM (Epley)', color: 'var(--chart-3)' },
} satisfies ChartConfig;

/** Etiqueta solo en el último punto: el valor actual, sin llenar la gráfica de números. */
function lastLabel(count: number, unit: string | undefined, fill: string) {
  return function LastLabel(props: { x?: number | string; y?: number | string; index?: number; value?: unknown }) {
    if (props.index !== count - 1 || props.value === undefined || props.value === null) return <g />;
    return (
      <text x={Number(props.x)} y={Number(props.y) - 10} textAnchor="end" fontSize={12} fontWeight={700} fill={fill}>
        {String(props.value)} {unit}
      </text>
    );
  };
}

/** Peso de trabajo y 1RM estimado por sesión (misma variante, solo la unidad más reciente). Un solo eje: ambos en la misma unidad. */
export function HistoryChart({ history, equip }: { history: Session[]; equip: Equip }) {
  const unit = history[0]?.unit;
  // Con barra se anotan solo los discos: la gráfica muestra lo levantado (discos + barra).
  const bar = unit ? liftedBar(equip, unit) : 0;
  const data = history
    .filter((s) => s.unit === unit)
    .slice(0, 16)
    .reverse()
    .map((s) => ({ d: shortDate(s.date), w: workingWeight(s) + bar, e: Math.round(bestE1rm(s, bar) * 10) / 10 }));

  if (data.length < 2)
    return <p className="rounded-xl border border-dashed p-4 text-center text-[13.5px] text-muted-foreground">Con 2 sesiones registradas aparece tu gráfica.</p>;

  return (
    <ChartContainer config={config} className="aspect-auto h-56 w-full">
      <LineChart data={data} margin={{ left: 0, right: 12, top: 22, bottom: 0 }}>
        <CartesianGrid vertical={false} strokeDasharray="3 3" />
        <XAxis dataKey="d" tickLine={false} axisLine={false} tickMargin={8} fontSize={11} minTickGap={16} />
        <YAxis width={34} tickCount={3} tickLine={false} axisLine={false} fontSize={11} domain={['dataMin - 5', 'dataMax + 5']} allowDecimals={false} />
        <ChartLegend verticalAlign="top" content={<ChartLegendContent className="justify-start pt-0 pb-2" />} />
        <ChartTooltip content={<ChartTooltipContent formatter={(v, name) => `${config[name as 'w' | 'e'].label}: ${v} ${unit}`} />} />
        <Line dataKey="e" type="monotone" stroke="var(--color-e)" strokeWidth={2} strokeDasharray="4 4" dot={false} />
        <Line
          dataKey="w"
          type="monotone"
          stroke="var(--color-w)"
          strokeWidth={2}
          dot={{ r: 4, fill: 'var(--color-w)', stroke: 'var(--surface)', strokeWidth: 2 }}
          activeDot={{ r: 6 }}
          label={lastLabel(data.length, unit, 'var(--foreground)')}
        />
      </LineChart>
    </ChartContainer>
  );
}
