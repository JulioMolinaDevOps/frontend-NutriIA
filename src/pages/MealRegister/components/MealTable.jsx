import { BookOpen, PencilLine, Plus, Trash2 } from 'lucide-react';
import { Badge, Button, Card, FoodTile, IconButton, MomentIcon } from '../../../components/ui';
import { findRecipeByName } from '../../../hooks/useRecipes';
import { MOMENTS, MOMENT_ORDER, groupMealsByMoment } from '../../../utils/foods';
import { formatNumber, formatTime } from '../../../utils/format';
import { sumMeals } from '../../../utils/nutrition-math';

const byTime = (a, b) => new Date(a.created_at) - new Date(b.created_at);

function MealActions({ meal, recipe, onShowRecipe, onEdit, onDelete }) {
  return (
    <div className="flex items-center justify-end gap-0.5">
      {recipe && <IconButton label={`Ver la receta de ${meal.name}`} icon={BookOpen} size="sm" onClick={() => onShowRecipe(recipe)} />}
      <IconButton label={`Editar ${meal.name}`} icon={PencilLine} size="sm" onClick={() => onEdit(meal)} />
      <IconButton label={`Eliminar ${meal.name}`} icon={Trash2} size="sm" variant="danger" onClick={() => onDelete(meal)} />
    </div>
  );
}

/**
 * Comidas del día agrupadas por momento. En escritorio es una tabla con hora, macros y energía;
 * en móvil, una lista. `canAdd` oculta "Añadir" en días pasados (el backend registra en la fecha actual).
 */
export function MealTable({ meals, recipes, dayLabel, canAdd, onAdd, onEdit, onDelete, onShowRecipe }) {
  const groups = groupMealsByMoment(meals);
  const total = sumMeals(meals);
  const actions = { onEdit, onDelete, onShowRecipe };

  return (
    <Card padding="none" className="overflow-hidden" aria-label={`Comidas del ${dayLabel}`}>
      {/* Escritorio */}
      <table className="hidden w-full border-collapse text-left md:table">
        <caption className="sr-only">Comidas del {dayLabel}, agrupadas por momento del día</caption>
        <thead>
          <tr className="etiqueta text-tinta-3">
            <th scope="col" className="w-20 py-3 pl-6 font-semibold">Hora</th>
            <th scope="col" className="py-3 font-semibold">Alimento</th>
            <th scope="col" className="w-28 py-3 pl-4 text-right font-semibold">Proteína</th>
            <th scope="col" className="w-40 py-3 pl-4 text-right font-semibold">Carbohidratos</th>
            <th scope="col" className="w-24 py-3 pl-4 text-right font-semibold">Grasas</th>
            <th scope="col" className="w-32 py-3 pl-4 text-right font-semibold">Energía</th>
            <th scope="col" className="w-36 py-3 pr-6">
              <span className="sr-only">Acciones</span>
            </th>
          </tr>
        </thead>
        {MOMENT_ORDER.map((moment) => {
          const items = [...groups[moment]].sort(byTime);
          const subtotal = sumMeals(items);
          const label = MOMENTS[moment].label;
          return (
            <tbody key={moment} className="border-t border-linea">
              <tr className="bg-superficie-2">
                <th scope="rowgroup" colSpan={5} className="py-2.5 pl-6 text-left font-normal">
                  <span className="flex items-center gap-2.5">
                    <span className="flex size-8 items-center justify-center rounded-icono bg-salvia text-marca" aria-hidden="true">
                      <MomentIcon moment={moment} size={16} />
                    </span>
                    <span className="text-boton font-semibold text-tinta">{label}</span>
                    <span className="font-mono text-cifra-sm text-tinta-3">
                      {items.length ? `${items.length} ${items.length === 1 ? 'registro' : 'registros'}` : 'sin registros'}
                    </span>
                  </span>
                </th>
                <td className="py-2.5 text-right font-mono text-cifra-sm font-semibold">{items.length ? `${formatNumber(subtotal.calories)} kcal` : ''}</td>
                <td className="py-2.5 pr-6 text-right">
                  {canAdd && (
                    <Button variant="ghost" size="sm" icon={Plus} onClick={() => onAdd(moment)} aria-label={`Añadir a ${label.toLowerCase()}`}>
                      Añadir
                    </Button>
                  )}
                </td>
              </tr>
              {items.map((meal) => {
                const recipe = findRecipeByName(recipes, meal.name);
                return (
                  <tr key={meal.id} className="border-t border-linea">
                    <td className="py-2.5 pl-6 font-mono text-cifra-sm text-tinta-3">{meal.created_at ? formatTime(meal.created_at) : '—'}</td>
                    <td className="py-2.5 pr-4">
                      <span className="flex items-center gap-3">
                        <FoodTile name={meal.name} />
                        <span className="min-w-0">
                          <span className="block text-cuerpo-sm font-medium text-tinta">{meal.name}</span>
                          {recipe && (
                            <Badge tone={recipe.isAiSuggested ? 'ia-suave' : 'marca'} className="mt-1">
                              {recipe.isAiSuggested ? 'Receta IA' : 'Receta guardada'}
                            </Badge>
                          )}
                        </span>
                      </span>
                    </td>
                    <td className="py-2.5 text-right font-mono text-cifra-sm">{formatNumber(meal.proteins)} g</td>
                    <td className="py-2.5 text-right font-mono text-cifra-sm">{formatNumber(meal.carbs)} g</td>
                    <td className="py-2.5 text-right font-mono text-cifra-sm">{formatNumber(meal.fats)} g</td>
                    <td className="py-2.5 text-right font-mono text-cifra-sm font-semibold">{formatNumber(meal.calories)} kcal</td>
                    <td className="py-2 pr-6">
                      <MealActions meal={meal} recipe={recipe} {...actions} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          );
        })}
        <tfoot className="border-t-2 border-tinta">
          <tr>
            <th scope="row" colSpan={2} className="py-3.5 pl-6 text-left text-boton font-semibold">
              Total del día
            </th>
            <td className="py-3.5 text-right font-mono text-cifra-sm font-semibold">{formatNumber(total.proteins)} g</td>
            <td className="py-3.5 text-right font-mono text-cifra-sm font-semibold">{formatNumber(total.carbs)} g</td>
            <td className="py-3.5 text-right font-mono text-cifra-sm font-semibold">{formatNumber(total.fats)} g</td>
            <td className="py-3.5 text-right font-mono text-cifra-sm font-semibold">{formatNumber(total.calories)} kcal</td>
            <td className="pr-6" />
          </tr>
        </tfoot>
      </table>

      {/* Móvil */}
      <div className="divide-y divide-linea md:hidden">
        {MOMENT_ORDER.map((moment) => {
          const items = [...groups[moment]].sort(byTime);
          const subtotal = sumMeals(items);
          const label = MOMENTS[moment].label;
          return (
            <section key={moment} aria-label={label} className="flex flex-col gap-3 px-4 py-4">
              <div className="flex items-center gap-2.5">
                <span className="flex size-8 items-center justify-center rounded-icono bg-salvia text-marca" aria-hidden="true">
                  <MomentIcon moment={moment} size={16} />
                </span>
                <h3 className="flex-1 text-boton font-semibold">{label}</h3>
                <span className="font-mono text-cifra-sm text-tinta-2">{items.length ? `${formatNumber(subtotal.calories)} kcal` : 'sin registros'}</span>
              </div>
              {items.length > 0 && (
                <ul className="flex flex-col gap-3">
                  {items.map((meal) => {
                    const recipe = findRecipeByName(recipes, meal.name);
                    return (
                      <li key={meal.id} className="flex items-start gap-3">
                        <FoodTile name={meal.name} />
                        <div className="min-w-0 flex-1">
                          <p className="text-cuerpo-sm font-medium">{meal.name}</p>
                          <p className="font-mono text-cifra-sm text-tinta-3">
                            {meal.created_at ? `${formatTime(meal.created_at)} · ` : ''}
                            {formatNumber(meal.calories)} kcal · P {formatNumber(meal.proteins)} · C {formatNumber(meal.carbs)} · G {formatNumber(meal.fats)}
                          </p>
                        </div>
                        <MealActions meal={meal} recipe={recipe} {...actions} />
                      </li>
                    );
                  })}
                </ul>
              )}
              {canAdd && (
                <Button variant={items.length ? 'ghost' : 'dashed'} size="sm" icon={Plus} className="self-start" onClick={() => onAdd(moment)}>
                  Añadir {label.toLowerCase()}
                </Button>
              )}
            </section>
          );
        })}
      </div>
    </Card>
  );
}
