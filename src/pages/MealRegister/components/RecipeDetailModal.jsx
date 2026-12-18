import { ArrowUpRight, Sparkles } from 'lucide-react';
import { Badge, Button, Modal } from '../../../components/ui';
import { Checklist, RecipeLabel } from '../../../components/recipes/RecipeContent';
import { formatKcal } from '../../../utils/format';

/** Detalle de la receta asociada a una comida del diario. */
export function RecipeDetailModal({ recipe, targets, onClose }) {
  return (
    <Modal
      open={Boolean(recipe)}
      onClose={onClose}
      size="lg"
      title={recipe?.name ?? ''}
      description={recipe ? `${formatKcal(recipe.calories)} por porción` : undefined}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cerrar
          </Button>
          {recipe && (
            <Button to={`/recipes?receta=${encodeURIComponent(recipe.id)}`} iconRight={ArrowUpRight} onClick={onClose}>
              Abrir en el recetario
            </Button>
          )}
        </>
      }
    >
      {recipe && (
        <div className="flex flex-col gap-6">
          {recipe.isAiSuggested && (
            <Badge tone="ia-suave" icon={Sparkles} className="self-start">
              Sugerida por el asistente
            </Badge>
          )}
          <div className="grid gap-6 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
            <RecipeLabel recipe={recipe} targets={targets} compact />
            <section aria-labelledby="ingredientes-modal" className="flex flex-col gap-2">
              <h3 id="ingredientes-modal" className="etiqueta text-tinta-3">
                Ingredientes
              </h3>
              <Checklist items={recipe.ingredients} label="Ingredientes" />
            </section>
          </div>
          {recipe.instructions?.length > 0 && (
            <section aria-labelledby="pasos-modal" className="flex flex-col gap-2">
              <h3 id="pasos-modal" className="etiqueta text-tinta-3">
                Preparación
              </h3>
              <Checklist items={recipe.instructions} numbered label="Pasos de preparación" />
            </section>
          )}
        </div>
      )}
    </Modal>
  );
}
