import { useId, useState } from 'react';
import { Check } from 'lucide-react';
import { NutritionLabel } from '../ui';
import { formatKcal, formatNumber, stripMarkdown } from '../../utils/format';
import { percentOf } from '../../utils/nutrition-math';
import { cn } from '../../utils/cn';

/** Filas de la etiqueta nutricional de una receta, con el % de la meta diaria. */
function recipeLabelRows(recipe, targets) {
  return [
    { key: 'kcal', label: 'Energía', value: formatKcal(recipe.calories), percent: percentOf(recipe.calories, targets.targetCalories), emphasis: true },
    { key: 'p', label: 'Proteína', macro: 'proteina', value: `${formatNumber(recipe.proteins)} g`, percent: percentOf(recipe.proteins, targets.proteinGoal) },
    { key: 'c', label: 'Carbohidratos', macro: 'carbohidratos', value: `${formatNumber(recipe.carbs)} g`, percent: percentOf(recipe.carbs, targets.carbsGoal) },
    { key: 'g', label: 'Grasas', macro: 'grasas', value: `${formatNumber(recipe.fats)} g`, percent: percentOf(recipe.fats, targets.fatsGoal) },
  ];
}

export function RecipeLabel({ recipe, targets, compact = false }) {
  return (
    <NutritionLabel
      title="Por porción"
      rows={recipeLabelRows(recipe, targets)}
      percentLabel="% meta"
      footnote="% de tu meta diaria de energía y macronutrientes."
      compact={compact}
    />
  );
}

/** Lista marcable: ingredientes (casillas) o pasos (numerados). El estado es solo de la vista. */
export function Checklist({ items = [], numbered = false, label }) {
  const baseId = useId();
  const [done, setDone] = useState(() => new Set());
  const toggle = (index) =>
    setDone((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });

  if (items.length === 0) return <p className="text-cuerpo-sm text-tinta-3">Sin datos.</p>;

  const List = numbered ? 'ol' : 'ul';
  return (
    <List aria-label={label} className="flex flex-col gap-1">
      {items.map((item, index) => {
        const id = `${baseId}-${index}`;
        const checked = done.has(index);
        return (
          <li key={id}>
            <label
              htmlFor={id}
              className="flex cursor-pointer items-start gap-3 rounded-widget px-2 py-2 transition-colors hover:bg-superficie-2"
            >
              <input id={id} type="checkbox" className="peer sr-only" checked={checked} onChange={() => toggle(index)} />
              <span
                aria-hidden="true"
                className={cn(
                  'mt-0.5 flex size-6 shrink-0 items-center justify-center border font-mono text-cifra-sm transition-colors peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[rgb(var(--foco))]',
                  numbered ? 'rounded-full' : 'rounded-[7px]',
                  checked ? 'border-primario bg-primario text-sobre-primario' : 'border-linea-fuerte text-tinta-2'
                )}
              >
                {checked ? <Check size={14} strokeWidth={2.5} /> : numbered ? index + 1 : null}
              </span>
              <span className={cn('text-cuerpo-sm', checked ? 'text-tinta-3 line-through' : 'text-tinta')}>{stripMarkdown(item)}</span>
            </label>
          </li>
        );
      })}
    </List>
  );
}
