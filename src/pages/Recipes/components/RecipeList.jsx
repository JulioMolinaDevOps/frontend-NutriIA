import { Sparkles } from 'lucide-react';
import { FoodTile } from '../../../components/ui';
import { formatKcal, formatNumber } from '../../../utils/format';
import { cn } from '../../../utils/cn';

/** Lista de recetas: cada fila abre su detalle (se refleja en la URL con ?receta=). */
export function RecipeList({ recipes, selectedId, onSelect }) {
  return (
    <ul className="flex flex-col gap-1.5" aria-label="Recetas">
      {recipes.map((recipe) => {
        const selected = String(recipe.id) === String(selectedId);
        return (
          <li key={recipe.id}>
            <button
              type="button"
              onClick={() => onSelect(recipe)}
              aria-current={selected ? 'true' : undefined}
              className={cn(
                'flex w-full items-center gap-3 rounded-widget border px-3 py-3 text-left transition-colors duration-150',
                selected ? 'border-primario bg-salvia' : 'border-linea bg-superficie hover:border-linea-fuerte'
              )}
            >
              <FoodTile name={recipe.name} className={selected ? 'border-primario/40 bg-superficie' : ''} />
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 text-cuerpo-sm font-semibold text-tinta">{recipe.name}</span>
                <span className="mt-0.5 flex flex-wrap items-center gap-x-2 font-mono text-cifra-sm text-tinta-3">
                  <span>{formatKcal(recipe.calories)}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    P {formatNumber(recipe.proteins)} · C {formatNumber(recipe.carbs)} · G {formatNumber(recipe.fats)}
                  </span>
                </span>
              </span>
              {recipe.isAiSuggested && (
                <span className="flex shrink-0 items-center gap-1 rounded-full bg-pomelo-suave px-2 py-1 text-cifra-sm font-semibold text-pomelo-tinta">
                  <Sparkles size={12} strokeWidth={2} aria-hidden="true" />
                  IA
                </span>
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
