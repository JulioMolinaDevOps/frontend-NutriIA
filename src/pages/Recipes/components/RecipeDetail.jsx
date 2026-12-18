import { ArrowLeft, Plus, Sparkles, Trash2, Volume2, VolumeX } from 'lucide-react';
import { Badge, Button, Card } from '../../../components/ui';
import { Checklist, RecipeLabel } from '../../../components/recipes/RecipeContent';
import { formatKcal } from '../../../utils/format';

/** Detalle de una receta: etiqueta nutricional, ingredientes y pasos marcables, y acciones. */
export function RecipeDetail({ recipe, targets, speaking, onSpeak, onLog, onDelete, onBack }) {
  return (
    <Card padding="none" className="overflow-hidden" aria-labelledby="receta-titulo">
      <div className="flex flex-col gap-4 border-b border-linea px-5 pb-5 pt-4 sm:px-6">
        <Button variant="link" icon={ArrowLeft} onClick={onBack} className="self-start lg:hidden">
          Volver al recetario
        </Button>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-2">
            {recipe.isAiSuggested ? (
              <Badge tone="ia-suave" icon={Sparkles} className="self-start">
                Sugerida por el asistente
              </Badge>
            ) : (
              <Badge tone="marca" className="self-start">
                Receta propia
              </Badge>
            )}
            <h2 id="receta-titulo" className="font-display text-titulo-1 font-medium leading-tight">
              {recipe.name}
            </h2>
            <p className="font-mono text-cifra text-tinta-2">{formatKcal(recipe.calories)} por porción</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button icon={Plus} onClick={onLog}>
            Registrar en el diario
          </Button>
          <Button variant="secondary" icon={speaking ? VolumeX : Volume2} onClick={onSpeak} aria-pressed={speaking}>
            {speaking ? 'Detener lectura' : 'Escuchar receta'}
          </Button>
          <Button variant="danger-ghost" icon={Trash2} onClick={onDelete}>
            Eliminar
          </Button>
        </div>
      </div>

      <div className="grid gap-6 px-5 py-5 sm:px-6 xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <RecipeLabel recipe={recipe} targets={targets} />
        <section aria-labelledby="receta-ingredientes" className="flex flex-col gap-2">
          <h3 id="receta-ingredientes" className="etiqueta text-tinta-3">
            Ingredientes · {recipe.ingredients?.length ?? 0}
          </h3>
          <Checklist key={`ing-${recipe.id}`} items={recipe.ingredients ?? []} label="Ingredientes" />
        </section>
      </div>

      <section aria-labelledby="receta-pasos" className="flex flex-col gap-2 border-t border-linea px-5 py-5 sm:px-6">
        <h3 id="receta-pasos" className="etiqueta text-tinta-3">
          Preparación · {recipe.instructions?.length ?? 0} pasos
        </h3>
        <Checklist key={`pasos-${recipe.id}`} items={recipe.instructions ?? []} numbered label="Pasos de preparación" />
      </section>
    </Card>
  );
}
