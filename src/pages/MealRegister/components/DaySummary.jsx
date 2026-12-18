import { Card, MACROS, MacroDot, ProgressBar } from '../../../components/ui';
import { formatKcal, formatNumber } from '../../../utils/format';

function Tile({ label, dot, value, goal, unit, tone, overText, leftText, barLabel }) {
  const over = value > goal;
  return (
    <div className="flex flex-col gap-2 bg-superficie p-5">
      <p className="etiqueta flex items-center gap-2 text-tinta-3">
        {dot}
        {label}
      </p>
      <p className="font-mono text-cifra-lg">
        {formatNumber(value)} <span className="text-cuerpo-sm text-tinta-3">/ {formatNumber(goal)} {unit}</span>
      </p>
      <ProgressBar value={value} max={goal} tone={tone} label={barLabel} />
      <p className={over ? 'text-cuerpo-sm font-medium text-peligro' : 'text-cuerpo-sm text-tinta-2'}>{over ? overText : leftText}</p>
    </div>
  );
}

/** Totales del día seleccionado frente a las metas, con barras. */
export function DaySummary({ totals, targets }) {
  const goal = targets.targetCalories;
  return (
    <Card padding="none" className="overflow-hidden" aria-label="Totales del día">
      <div className="grid gap-px bg-linea sm:grid-cols-2 xl:grid-cols-4">
        <Tile
          label="Energía"
          value={totals.calories}
          goal={goal}
          unit="kcal"
          tone="marca"
          overText={`${formatKcal(totals.calories - goal)} sobre la meta`}
          leftText={`Quedan ${formatKcal(goal - totals.calories)}`}
          barLabel={`Energía: ${formatNumber(totals.calories)} de ${formatKcal(goal)}`}
        />
        {MACROS.map((macro) => {
          const value = totals[macro.id];
          const macroGoal = targets[macro.goal];
          return (
            <Tile
              key={macro.id}
              label={macro.label}
              dot={<MacroDot macro={macro.macro} />}
              value={value}
              goal={macroGoal}
              unit="g"
              tone={macro.macro}
              overText={`${formatNumber(value - macroGoal)} g sobre la meta`}
              leftText={`Faltan ${formatNumber(macroGoal - value)} g`}
              barLabel={`${macro.label}: ${formatNumber(value)} de ${formatNumber(macroGoal)} gramos`}
            />
          );
        })}
      </div>
    </Card>
  );
}
