import { PencilLine, Plus, Trash2 } from 'lucide-react';
import { ArrowButton, Button, Card, FoodTile, IconButton, MomentIcon } from '../../../components/ui';
import { MOMENTS, MOMENT_ORDER, groupMealsByMoment } from '../../../utils/foods';
import { formatNumber, formatTime } from '../../../utils/format';
import { sumMeals } from '../../../utils/nutrition-math';
import { cn } from '../../../utils/cn';

/** Tu día en comidas: los cuatro momentos en columnas, con editar y eliminar por alimento. */
export function DayMealsCard({ meals, onAdd, onEdit, onDelete }) {
  const groups = groupMealsByMoment(meals);
  const total = sumMeals(meals);

  return (
    <Card padding="none" className="overflow-hidden" aria-labelledby="dia-comidas">
      <div className="flex flex-wrap items-baseline justify-between gap-3 px-6 pb-3 pt-5">
        <h2 id="dia-comidas" className="font-display text-[26px] font-medium leading-8 tracking-[-0.02em]">
          Tu día en comidas
        </h2>
        <p className="font-mono text-cifra-sm text-tinta-3">
          {meals.length} {meals.length === 1 ? 'registro' : 'registros'} · {formatNumber(total.calories)} kcal
        </p>
      </div>
      <div className="grid sm:grid-cols-2 xl:grid-cols-4">
        {MOMENT_ORDER.map((moment, index) => {
          const items = [...groups[moment]].sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
          const subtotal = sumMeals(items);
          const first = items[0];
          const label = MOMENTS[moment].label;
          return (
            <section
              key={moment}
              aria-label={label}
              className={cn(
                'flex flex-col gap-3 border-t border-linea px-6 pb-5 pt-4',
                index % 2 === 1 && 'sm:border-l',
                index > 0 && 'xl:border-l',
                items.length === 0 && 'bg-superficie-2'
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-9 items-center justify-center rounded-icono bg-salvia text-marca" aria-hidden="true">
                    <MomentIcon moment={moment} size={18} />
                  </span>
                  <div>
                    <p className="font-mono text-cifra-sm text-tinta-3">{first?.created_at ? formatTime(first.created_at) : 'pendiente'}</p>
                    <h3 className="font-display text-titulo-2 font-medium">{label}</h3>
                  </div>
                </div>
                {items.length > 0 && <ArrowButton to="/meals" label={`Abrir ${label.toLowerCase()} en el diario`} />}
              </div>

              {items.length > 0 ? (
                <>
                  <div>
                    <p className="font-mono text-[22px] leading-7">
                      {formatNumber(subtotal.calories)} <span className="text-cifra-sm text-tinta-3">kcal</span>
                    </p>
                    <p className="font-mono text-cifra-sm text-tinta-3">
                      P {formatNumber(subtotal.proteins)} · C {formatNumber(subtotal.carbs)} · G {formatNumber(subtotal.fats)}
                    </p>
                  </div>
                  <ul className="flex flex-col gap-1.5">
                    {items.map((meal) => (
                      <li key={meal.id} className="group relative flex items-center gap-2.5">
                        <FoodTile name={meal.name} />
                        <p className="line-clamp-2 min-w-0 flex-1 text-cuerpo-sm font-medium leading-5 text-tinta" title={meal.name}>
                          {meal.name}
                        </p>
                        <span className="shrink-0 font-mono text-cifra-sm text-tinta-2">{formatNumber(meal.calories)}</span>
                        <div className="flex shrink-0 rounded-full bg-superficie lg:absolute lg:right-0 lg:top-1/2 lg:-translate-y-1/2 lg:opacity-0 lg:shadow-flotante lg:transition-opacity lg:group-focus-within:opacity-100 lg:group-hover:opacity-100">
                          <IconButton label={`Editar ${meal.name}`} icon={PencilLine} size="sm" onClick={() => onEdit(meal)} />
                          <IconButton label={`Eliminar ${meal.name}`} icon={Trash2} size="sm" variant="danger" onClick={() => onDelete(meal)} />
                        </div>
                      </li>
                    ))}
                  </ul>
                  <Button variant="ghost" size="sm" icon={Plus} className="mt-auto self-start" onClick={() => onAdd(moment)}>
                    Añadir a {label.toLowerCase()}
                  </Button>
                </>
              ) : (
                <>
                  <p className="text-cuerpo-sm text-tinta-2">Aún sin registrar.</p>
                  <Button variant="dashed" size="sm" icon={Plus} className="mt-auto self-start" onClick={() => onAdd(moment)}>
                    Añadir {label.toLowerCase()}
                  </Button>
                </>
              )}
            </section>
          );
        })}
      </div>
    </Card>
  );
}
