import { useId, useState } from 'react';
import { ArrowUpRight, BookOpen, Check, ChevronDown, Plus, Sparkles } from 'lucide-react';
import { Badge, Button, IconButton, MomentIcon, Notice } from '../../../components/ui';
import { Checklist, RecipeLabel } from '../../../components/recipes/RecipeContent';
import { getMoment } from '../../../utils/foods';
import { formatKcal, formatNumber } from '../../../utils/format';
import { cn } from '../../../utils/cn';

const chatLink = (question) => `/chat?pregunta=${encodeURIComponent(question)}`;

/**
 * Fila de una comida del plan: resumen, estado de registro y detalle desplegable con
 * etiqueta nutricional, lista de compra (si hay receta guardada) y la pregunta a la IA.
 */
export function PlanMealRow({ item, recipe, targets, dayState, logging, onLog }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const moment = getMoment(item.moment).label.toLowerCase();
  const whyQuestion = `¿Por qué mi plan me propone «${item.name}» para el ${moment}? Explícalo con mi perfil y mis metas.`;
  const recipeQuestion = `Dame la receta de «${item.name}» para una porción de unas ${item.calories} kcal, con ingredientes y pasos.`;

  return (
    <li className="border-t border-linea first:border-t-0">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 px-5 py-4 sm:px-6">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-icono bg-salvia text-marca" aria-hidden="true">
          <MomentIcon moment={item.moment} size={18} />
        </span>
        <div className="min-w-0 flex-1 basis-56">
          <p className="etiqueta text-tinta-3">{getMoment(item.moment).label}</p>
          <p className="text-cuerpo font-semibold text-tinta">{item.name}</p>
          <p className="font-mono text-cifra-sm text-tinta-3">
            {formatKcal(item.calories)} · P {formatNumber(item.proteins)} · C {formatNumber(item.carbs)} · G {formatNumber(item.fats)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {item.logged ? (
            <Badge tone="exito" icon={Check}>
              Registrada
            </Badge>
          ) : dayState === 'today' ? (
            <Button size="sm" variant="secondary" icon={Plus} loading={logging} onClick={onLog}>
              Registrar
            </Button>
          ) : dayState === 'past' ? (
            <Badge tone="neutral">Sin registrar</Badge>
          ) : null}
          <IconButton
            label={open ? `Ocultar el detalle de ${item.name}` : `Ver el detalle de ${item.name}`}
            icon={ChevronDown}
            variant="outline"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpen((value) => !value)}
            className={cn('transition-transform duration-200', open && 'rotate-180')}
          />
        </div>
      </div>

      {open && (
        <div id={panelId} className="grid gap-6 border-t border-linea bg-superficie-2 px-5 py-5 sm:px-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <RecipeLabel recipe={item} targets={targets} compact />
          <div className="flex flex-col gap-5">
            <section aria-label="Lista de compra" className="flex flex-col gap-2">
              <h3 className="etiqueta text-tinta-3">Lista de compra</h3>
              {recipe ? (
                <>
                  <Checklist items={recipe.ingredients} label={`Ingredientes de ${item.name}`} />
                  <Button to={`/recipes?receta=${encodeURIComponent(recipe.id)}`} variant="link" iconRight={ArrowUpRight} className="self-start">
                    Ver la receta completa
                  </Button>
                </>
              ) : (
                <>
                  <Notice tone="info" icon={BookOpen}>
                    Aún no tienes la receta de este plato. Pídela al asistente y guárdala: sus ingredientes aparecerán aquí.
                  </Notice>
                  <Button to={chatLink(recipeQuestion)} variant="ai" icon={Sparkles} className="self-start">
                    Pedir la receta a la IA
                  </Button>
                </>
              )}
            </section>
            <section aria-label="Por qué esta comida" className="flex flex-col gap-2 border-t border-linea pt-4">
              <h3 className="etiqueta text-tinta-3">Por qué esta comida</h3>
              <p className="text-cuerpo-sm text-tinta-2">
                El asistente te explica cómo encaja en tu meta, tus condiciones y el resto del día.
              </p>
              <Button to={chatLink(whyQuestion)} variant="ai" icon={Sparkles} className="self-start">
                Preguntar a la IA
              </Button>
            </section>
          </div>
        </div>
      )}
    </li>
  );
}
