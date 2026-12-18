import { ChevronLeft, ChevronRight } from 'lucide-react';
import { IconButton } from '../../../components/ui';
import { formatDayLabel, formatNumber, formatShortDay, isSameDay } from '../../../utils/format';
import { cn } from '../../../utils/cn';

/** Selector de siete días: cada día muestra su energía total frente a la meta. */
export function WeekStrip({ days, selected, goal, onSelect, onPrev, onNext, canNext }) {
  const today = new Date();
  return (
    <div className="flex items-center gap-2">
      <IconButton label="Día anterior" icon={ChevronLeft} variant="outline" onClick={onPrev} />
      <ol aria-label="Últimos días" className="grid flex-1 grid-cols-7 gap-1.5 sm:gap-2">
        {days.map(({ date, calories, count }) => {
          const active = isSameDay(date, selected);
          const isToday = isSameDay(date, today);
          const ratio = goal > 0 ? calories / goal : 0;
          const over = ratio > 1;
          const summary = count ? `${formatNumber(calories)} kcal` : 'sin registros';
          return (
            <li key={date.toDateString()}>
              <button
                type="button"
                onClick={() => onSelect(date)}
                aria-pressed={active}
                aria-label={`${isToday ? 'Hoy, ' : ''}${formatDayLabel(date)}: ${summary}`}
                className={cn(
                  'flex w-full flex-col items-center gap-1 rounded-widget border px-1 pb-2.5 pt-2 transition-colors duration-150',
                  active ? 'border-bosque bg-bosque text-sobre-bosque' : 'border-linea bg-superficie text-tinta hover:border-linea-fuerte'
                )}
              >
                <span className={cn('etiqueta', active ? 'text-sobre-bosque-2' : isToday ? 'text-marca' : 'text-tinta-3')}>
                  {isToday ? 'Hoy' : formatShortDay(date)}
                </span>
                <span className="font-display text-titulo-3 font-semibold leading-6">{date.getDate()}</span>
                <span
                  className={cn(
                    'hidden font-mono text-cifra-sm sm:block',
                    active ? (over ? 'text-peligro-viva' : 'text-lima') : over ? 'text-peligro' : count ? 'text-tinta-2' : 'text-tinta-3'
                  )}
                >
                  {count ? formatNumber(calories) : '—'}
                </span>
                <span aria-hidden="true" className={cn('block h-1 w-7 overflow-hidden rounded-full', active ? 'bg-bosque-3' : 'bg-pozo')}>
                  <span
                    className={cn('block h-full rounded-full', over ? (active ? 'bg-peligro-viva' : 'bg-peligro') : active ? 'bg-lima' : 'bg-primario')}
                    style={{ width: `${Math.min(ratio, 1) * 100}%` }}
                  />
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <IconButton label="Día siguiente" icon={ChevronRight} variant="outline" onClick={onNext} disabled={!canNext} />
    </div>
  );
}
