import { CircleCheck, FlaskConical } from 'lucide-react';
import { Badge, Card, CardHeader, MACROS, MacroDot, ProgressBar, RangeBar, Seal } from '../../../components/ui';
import { formatNumber } from '../../../utils/format';
import { MACRO_RANGES } from '../../../utils/stats';

export function KpiCard({ label, value, unit, detail, progress }) {
  return (
    <Card padding="sm" className="flex flex-col gap-2">
      <p className="etiqueta text-tinta-3">{label}</p>
      <p className="font-mono text-cifra-lg">
        {value} {unit && <span className="text-cuerpo-sm text-tinta-3">{unit}</span>}
      </p>
      {progress && <ProgressBar value={progress.value} max={progress.max} tone={progress.tone} size="sm" label={progress.label} />}
      <p className="text-cuerpo-sm text-tinta-2">{detail}</p>
    </Card>
  );
}

const SEALS = [
  { id: 'calorias', top: 'EXCESO DE', bottom: 'CALORÍAS' },
  { id: 'grasas', top: 'ALTO EN', bottom: 'GRASAS' },
  { id: 'carbohidratos', top: 'ALTO EN', bottom: 'CARBOHIDRATOS' },
];

/** Sellos acumulados en el periodo: cuántos días se superó cada meta. */
export function SealsCard({ counts, loggedDays }) {
  const total = counts.calorias + counts.grasas + counts.carbohidratos;
  return (
    <Card tone="salvia" className="flex flex-col gap-4 xl:self-start" aria-labelledby="sellos-periodo">
      <CardHeader id="sellos-periodo" title="Sellos del periodo" description={`Sobre ${loggedDays} ${loggedDays === 1 ? 'día registrado' : 'días registrados'}.`} />
      {total === 0 ? (
        <div className="flex items-center gap-3 rounded-widget bg-superficie px-4 py-3 text-cuerpo-sm">
          <CircleCheck size={20} strokeWidth={1.75} className="shrink-0 text-exito" aria-hidden="true" />
          {loggedDays ? 'Ningún día superó tus metas de energía, grasas o carbohidratos.' : 'Registra comidas para ver tus sellos.'}
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {SEALS.filter((seal) => counts[seal.id] > 0).map((seal) => (
            <li key={seal.id} className="flex items-center gap-4">
              <Seal top={seal.top} bottom={seal.bottom} size={64} />
              <p className="text-cuerpo-sm text-tinta-2">
                <span className="block font-mono text-cifra-lg text-tinta">
                  {counts[seal.id]} {counts[seal.id] === 1 ? 'día' : 'días'}
                </span>
                {seal.top.toLowerCase()} {seal.bottom.toLowerCase()}
              </p>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

/** Reparto promedio de la energía entre macros frente a los rangos de referencia (AMDR). */
export function EnergySplitCard({ share, hasData }) {
  return (
    <Card className="flex flex-col gap-5" aria-labelledby="reparto-energia">
      <CardHeader id="reparto-energia" title="Reparto de la energía" description="Promedio de los días registrados frente a los rangos de referencia." />
      {MACROS.map((macro) => {
        const range = MACRO_RANGES[macro.macro];
        const value = share[macro.macro];
        const inRange = value >= range.low && value <= range.high;
        return (
          <div key={macro.id} className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between gap-3">
              <span className="flex items-center gap-2 text-cuerpo-sm font-medium">
                <MacroDot macro={macro.macro} />
                {macro.label}
              </span>
              <span className="flex items-baseline gap-2">
                <span className="font-mono text-cifra font-semibold">{hasData ? `${value} %` : '—'}</span>
                {hasData && <Badge tone={inRange ? 'exito' : 'aviso'}>{inRange ? 'En rango' : value < range.low ? 'Bajo' : 'Alto'}</Badge>}
              </span>
            </div>
            <RangeBar
              label={`${macro.label}, porcentaje de la energía`}
              value={hasData ? value : NaN}
              valueText={hasData ? undefined : 'sin datos'}
              min={0}
              max={70}
              low={range.low}
              high={range.high}
              format={(n) => `${formatNumber(n)} %`}
            />
          </div>
        );
      })}
      <p className="text-cifra-sm text-tinta-3">Rangos aceptables de distribución de macronutrientes (AMDR, Institute of Medicine).</p>
    </Card>
  );
}

/** Micronutrientes: estimación por nombre de alimento, rotulada como tal. */
export function MicronutrientsCard({ items, prioritized }) {
  return (
    <Card className="flex flex-col gap-4" aria-labelledby="micronutrientes">
      <CardHeader
        id="micronutrientes"
        title="Fuentes de micronutrientes"
        description={prioritized ? 'Los que priorizas en tu perfil.' : 'Elige cuáles priorizar en tu perfil clínico.'}
        action={
          <Badge tone="aviso" icon={FlaskConical}>
            Estimación
          </Badge>
        }
      />
      <ul className="flex flex-col divide-y divide-linea">
        {items.map((item) => (
          <li key={item.key} className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
            <div className="min-w-0">
              <p className="text-cuerpo-sm font-semibold">{item.label}</p>
              <p className="truncate text-cifra-sm text-tinta-3">{item.foods.length ? [...new Set(item.foods)].slice(0, 3).join(' · ') : 'Sin fuentes reconocidas en el periodo'}</p>
            </div>
            <p className="shrink-0 font-mono text-cifra-sm">
              {item.count} {item.count === 1 ? 'comida' : 'comidas'}
            </p>
          </li>
        ))}
      </ul>
      <p className="text-cifra-sm text-tinta-3">Se estima por el nombre de cada comida: no mide cantidades ni reemplaza un análisis de laboratorio.</p>
    </Card>
  );
}
