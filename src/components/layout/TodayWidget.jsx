import { Link } from 'react-router-dom';
import { GlassWater, Plus } from 'lucide-react';
import { useNutrition } from '../../context/NutritionContext';
import { useNotificationSystem } from '../../context/NotificationContext';
import { formatKcal, formatNumber, formatShortDay } from '../../utils/format';
import { GLASS_ML, percentOf } from '../../utils/nutrition-math';
import { MACROS, ProgressBar, Ring } from '../ui';
import { cn } from '../../utils/cn';

const VIVA = { proteina: 'text-proteina-viva', carbohidratos: 'text-carbohidratos-viva', grasas: 'text-grasas-viva' };

/** Signos vitales del día dentro de la barra lateral (fondo bosque). */
export function TodayWidget({ collapsed = false }) {
  const { dailyTotals, targets, waterMl, addWater } = useNutrition();
  const { triggerToast } = useNotificationSystem();
  const today = new Date();
  const percent = percentOf(dailyTotals.calories, targets.targetCalories);
  const remaining = targets.targetCalories - dailyTotals.calories;
  const over = remaining < 0;
  const glasses = Math.min(8, Math.floor(waterMl / GLASS_ML));
  const ringLabel = `${formatNumber(dailyTotals.calories)} de ${formatKcal(targets.targetCalories)}, ${percent} % de tu meta de hoy. Abrir el panel`;
  const progressTone = over ? 'stroke-peligro-viva' : 'stroke-lima';

  const handleWater = () => {
    addWater(GLASS_ML);
    triggerToast('Vaso de agua registrado.', 'success');
  };

  if (collapsed) {
    return (
      <Link to="/dashboard" title={ringLabel} aria-label={ringLabel} className="mx-auto flex flex-col items-center gap-1 rounded-widget p-1.5 hover:bg-bosque-2">
        <Ring value={dailyTotals.calories} max={targets.targetCalories} size={44} stroke={6} trackClassName="stroke-bosque-2" progressClassName={progressTone} />
        <span className="font-mono text-cifra-sm text-sobre-bosque-2">{percent}%</span>
      </Link>
    );
  }

  return (
    <section aria-labelledby="widget-hoy" className="flex flex-col gap-3 rounded-widget bg-bosque-2 p-3">
      <div className="flex items-center gap-3">
        <Link to="/dashboard" aria-label={ringLabel} title="Abrir el panel" className="relative shrink-0 rounded-full">
          <Ring value={dailyTotals.calories} max={targets.targetCalories} size={52} stroke={6} trackClassName="stroke-bosque" progressClassName={progressTone} />
          <span aria-hidden="true" className={cn('absolute inset-0 flex items-center justify-center font-mono text-[11px] font-semibold', over ? 'text-peligro-viva' : 'text-lima')}>
            {percent}%
          </span>
        </Link>
        <div className="min-w-0 flex-1">
          <h2 id="widget-hoy" className="etiqueta text-sobre-bosque-2">
            Hoy · {formatShortDay(today)} {today.getDate()}
          </h2>
          <p className="font-mono text-[20px] leading-6 tracking-[-0.02em]">
            {formatNumber(dailyTotals.calories)} <span className="text-cifra-sm tracking-normal text-sobre-bosque-2">/ {formatKcal(targets.targetCalories)}</span>
          </p>
          <p className={cn('text-cifra-sm', over ? 'text-peligro-viva' : 'text-sobre-bosque-2')}>
            {over ? `${formatKcal(-remaining)} sobre la meta` : `Quedan ${formatKcal(remaining)}`}
          </p>
        </div>
      </div>

      <dl className="grid grid-cols-3 gap-2.5">
        {MACROS.map((macro) => {
          const value = Math.round(dailyTotals[macro.id]);
          const goal = targets[macro.goal];
          return (
            <div key={macro.id} className="flex min-w-0 flex-col gap-1">
              <div className="flex items-baseline justify-between gap-1 font-mono text-cifra-sm">
                <dt className={cn('font-semibold', VIVA[macro.macro])}>
                  <abbr title={macro.label} className="no-underline">{macro.letter}</abbr>
                </dt>
                <dd className={value > goal ? 'text-peligro-viva' : 'text-sobre-bosque'}>
                  {value}
                  <span className={value > goal ? '' : 'text-sobre-bosque-2'}>/{goal}</span>
                </dd>
              </div>
              <ProgressBar value={value} max={goal} tone={`${macro.macro}-viva`} track="bosque" overTone="viva" size="sm" label={`${macro.label}: ${value} de ${goal} gramos`} />
            </div>
          );
        })}
      </dl>

      <div className="flex items-center gap-2.5 border-t border-bosque-3 pt-2.5">
        <GlassWater size={16} strokeWidth={1.75} className="shrink-0 text-agua-viva" aria-hidden="true" />
        <div role="img" aria-label={`${glasses} de 8 vasos de agua`} className="grid flex-1 grid-cols-8 gap-[3px]">
          {Array.from({ length: 8 }, (_, index) => (
            <span key={index} className={cn('h-3.5 rounded-[3px]', index < glasses ? 'bg-agua-viva' : 'bg-bosque')} />
          ))}
        </div>
        <button
          type="button"
          onClick={handleWater}
          aria-label="Añadir un vaso de agua de 250 ml"
          title="Añadir un vaso de agua de 250 ml"
          className="flex size-7 shrink-0 items-center justify-center rounded-full bg-bosque-3 text-sobre-bosque transition-colors hover:bg-bosque"
        >
          <Plus size={14} strokeWidth={2.25} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
