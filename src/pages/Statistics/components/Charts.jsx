import { Bar, BarChart, CartesianGrid, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card, CardHeader, MacroDot } from '../../../components/ui';
import { useChartColors } from '../../../hooks/useChartColors';
import { capitalize, formatDayLabel, formatNumber, formatShortDay } from '../../../utils/format';

const tickFor = (series) => (day) => (series.length > 7 ? String(day.date.getDate()) : `${day.label} ${day.date.getDate()}`);

function ChartTooltip({ active, payload, rows }) {
  if (!active || !payload?.length) return null;
  const datum = payload[0].payload;
  return (
    <div className="rounded-widget border border-linea bg-superficie px-3.5 py-2.5 text-tinta shadow-flotante">
      <p className="text-cuerpo-sm font-semibold">{capitalize(formatDayLabel(datum.date))}</p>
      {rows(datum).map((row) => (
        <p key={row.label} className="flex items-center gap-2 font-mono text-cifra-sm">
          {row.macro && <MacroDot macro={row.macro} />}
          <span className="text-tinta-2">{row.label}</span>
          <span className="ml-auto pl-4 font-semibold">{row.value}</span>
        </p>
      ))}
    </div>
  );
}

function axisProps(colors) {
  return {
    tickLine: false,
    axisLine: false,
    tick: { fill: colors['tinta-3'], fontSize: 12, fontFamily: 'Geist Mono Variable, monospace' },
  };
}

function DataTable({ caption, columns, rows }) {
  return (
    <table className="sr-only">
      <caption>{caption}</caption>
      <thead>
        <tr>
          {columns.map((column) => (
            <th key={column} scope="col">
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row[0]}>
            {row.map((cell, index) => (index === 0 ? <th key={index} scope="row">{cell}</th> : <td key={index}>{cell}</td>))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Energía por día frente a la meta; clic en una barra abre ese día en el diario. */
export function EnergyChart({ series, goal, onSelectDay }) {
  const colors = useChartColors();
  const data = series.map((day) => ({ ...day, tick: tickFor(series)(day) }));
  return (
    <Card className="flex flex-col gap-4" aria-labelledby="grafico-energia">
      <CardHeader
        id="grafico-energia"
        title="Energía por día"
        description="Toca un día para abrirlo en el diario."
        action={
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-cifra-sm text-tinta-2">
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-[3px] bg-primario" aria-hidden="true" /> Dentro de la meta
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-[3px] bg-peligro" aria-hidden="true" /> Sobre la meta
            </span>
          </div>
        }
      />
      <div aria-hidden="true" className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 12, right: 8, bottom: 0, left: 0 }} accessibilityLayer={false}>
            <CartesianGrid vertical={false} stroke={colors.linea} strokeDasharray="3 4" />
            <XAxis dataKey="tick" {...axisProps(colors)} interval="preserveStartEnd" minTickGap={8} />
            <YAxis {...axisProps(colors)} width={52} tickFormatter={(value) => formatNumber(value)} />
            <Tooltip
              cursor={{ fill: colors.pozo, opacity: 0.7 }}
              content={<ChartTooltip rows={(day) => [{ label: 'Energía', value: day.count ? `${formatNumber(day.calories)} kcal` : 'sin registros' }, { label: 'Meta', value: `${formatNumber(goal)} kcal` }]} />}
            />
            <ReferenceLine y={goal} stroke={colors['tinta-2']} strokeDasharray="6 4" ifOverflow="extendDomain" />
            <Bar dataKey="calories" radius={[6, 6, 2, 2]} maxBarSize={40} cursor="pointer" onClick={(entry) => onSelectDay(entry?.payload ?? entry)}>
              {data.map((day) => (
                <Cell key={day.key} fill={day.calories > goal ? colors.peligro : colors.primario} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <DataTable
        caption={`Energía por día frente a la meta de ${formatNumber(goal)} kcal`}
        columns={['Día', 'Energía']}
        rows={series.map((day) => [capitalize(formatDayLabel(day.date)), day.count ? `${formatNumber(day.calories)} kcal` : 'Sin registros'])}
      />
    </Card>
  );
}

const MACRO_BARS = [
  { key: 'proteins', macro: 'proteina', label: 'Proteína' },
  { key: 'carbs', macro: 'carbohidratos', label: 'Carbohidratos' },
  { key: 'fats', macro: 'grasas', label: 'Grasas' },
];

/** Gramos de cada macro por día, apilados. */
export function MacrosChart({ series }) {
  const colors = useChartColors();
  const data = series.map((day) => ({ ...day, tick: tickFor(series)(day) }));
  return (
    <Card className="flex flex-col gap-4" aria-labelledby="grafico-macros">
      <CardHeader
        id="grafico-macros"
        title="Macronutrientes por día"
        description="Gramos de proteína, carbohidratos y grasas."
        action={
          <div className="flex flex-wrap gap-x-3 gap-y-1 text-cifra-sm text-tinta-2">
            {MACRO_BARS.map((bar) => (
              <span key={bar.key} className="flex items-center gap-1.5">
                <MacroDot macro={bar.macro} /> {bar.label}
              </span>
            ))}
          </div>
        }
      />
      <div aria-hidden="true" className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }} accessibilityLayer={false}>
            <CartesianGrid vertical={false} stroke={colors.linea} strokeDasharray="3 4" />
            <XAxis dataKey="tick" {...axisProps(colors)} interval="preserveStartEnd" minTickGap={8} />
            <YAxis {...axisProps(colors)} width={44} tickFormatter={(value) => formatNumber(value)} />
            <Tooltip
              cursor={{ fill: colors.pozo, opacity: 0.7 }}
              content={<ChartTooltip rows={(day) => MACRO_BARS.map((bar) => ({ label: bar.label, macro: bar.macro, value: `${formatNumber(day[bar.key])} g` }))} />}
            />
            {MACRO_BARS.map((bar, index) => (
              <Bar
                key={bar.key}
                dataKey={bar.key}
                stackId="macros"
                fill={colors[bar.macro]}
                maxBarSize={40}
                radius={index === MACRO_BARS.length - 1 ? [6, 6, 0, 0] : [0, 0, 0, 0]}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
      <DataTable
        caption="Gramos de macronutrientes por día"
        columns={['Día', 'Proteína', 'Carbohidratos', 'Grasas']}
        rows={series.map((day) => [capitalize(formatDayLabel(day.date)), `${formatNumber(day.proteins)} g`, `${formatNumber(day.carbs)} g`, `${formatNumber(day.fats)} g`])}
      />
    </Card>
  );
}

/** Agua por día desde el historial guardado; los días sin dato quedan vacíos. */
export function WaterChart({ history, goal }) {
  const colors = useChartColors();
  const data = history.map((day) => ({ ...day, label: formatShortDay(day.date), value: day.ml ?? 0 }));
  const withData = history.filter((day) => day.ml !== null);
  return (
    <Card className="flex flex-col gap-4" aria-labelledby="grafico-agua">
      <CardHeader
        id="grafico-agua"
        title="Hidratación"
        description={withData.length ? `${withData.length} de ${history.length} días con registro de agua.` : 'Aún no hay agua registrada en este periodo.'}
      />
      <div aria-hidden="true" className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data.map((day) => ({ ...day, tick: tickFor(data)(day) }))} margin={{ top: 8, right: 8, bottom: 0, left: 0 }} accessibilityLayer={false}>
            <CartesianGrid vertical={false} stroke={colors.linea} strokeDasharray="3 4" />
            <XAxis dataKey="tick" {...axisProps(colors)} interval="preserveStartEnd" minTickGap={8} />
            <YAxis {...axisProps(colors)} width={52} tickFormatter={(value) => formatNumber(value)} />
            <Tooltip
              cursor={{ fill: colors.pozo, opacity: 0.7 }}
              content={<ChartTooltip rows={(day) => [{ label: 'Agua', value: day.ml === null ? 'sin dato' : `${formatNumber(day.ml)} ml` }]} />}
            />
            <ReferenceLine y={goal} stroke={colors['tinta-2']} strokeDasharray="6 4" ifOverflow="extendDomain" />
            <Bar dataKey="value" fill={colors.agua} radius={[6, 6, 2, 2]} maxBarSize={40} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="text-cifra-sm text-tinta-3">El agua se guarda en este dispositivo. Meta: {formatNumber(goal)} ml al día.</p>
      <DataTable
        caption="Agua por día"
        columns={['Día', 'Agua']}
        rows={history.map((day) => [capitalize(formatDayLabel(day.date)), day.ml === null ? 'Sin dato' : `${formatNumber(day.ml)} ml`])}
      />
    </Card>
  );
}
