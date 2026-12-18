import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BookOpen, CircleAlert, Plus, Search, Sparkles } from 'lucide-react';
import { useNutrition } from '../../context/NutritionContext';
import { useNotificationSystem } from '../../context/NotificationContext';
import { removeRecipeFromCache, useRecipes } from '../../hooks/useRecipes';
import { useSpeechSynthesis } from '../../hooks/useSpeechSynthesis';
import { recipeService } from '../../services/api';
import { RecipeFormModal } from '../../components/recipes/RecipeFormModal';
import { Button, Card, ConfirmDialog, EmptyState, Input, Notice, PageHeader, PageLoader, SegmentedControl } from '../../components/ui';
import { stripMarkdown } from '../../utils/format';
import { RecipeList } from './components/RecipeList';
import { RecipeDetail } from './components/RecipeDetail';
import { LogRecipeModal } from './components/LogRecipeModal';

const FILTERS = [
  { value: 'todas', label: 'Todas' },
  { value: 'ia', label: 'De la IA' },
  { value: 'mias', label: 'Mías' },
];

const normalize = (text = '') => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const readVoiceProfile = () => {
  try {
    return localStorage.getItem('nutriai_voice_profile') || 'neutral';
  } catch {
    return 'neutral';
  }
};

function speechFor(recipe) {
  const ingredients = (recipe.ingredients ?? []).map(stripMarkdown).join(', ');
  const steps = (recipe.instructions ?? []).map((step, index) => `Paso ${index + 1}: ${stripMarkdown(step)}`).join('. ');
  return `${recipe.name}. ${recipe.calories} calorías por porción, ${recipe.proteins} gramos de proteína, ${recipe.carbs} de carbohidratos y ${recipe.fats} de grasa. Ingredientes: ${ingredients}. Preparación: ${steps}.`;
}

const RecipesPage = () => {
  const { targets } = useNutrition();
  const { triggerToast } = useNotificationSystem();
  const { recipes, loading, error, refresh } = useRecipes();
  const { speak, stop, isSpeaking, speakingMsgId } = useSpeechSynthesis();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('todas');
  const [creating, setCreating] = useState(null);
  const [logging, setLogging] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const q = normalize(query.trim());
  const visible = recipes.filter((recipe) => {
    if (filter === 'ia' && !recipe.isAiSuggested) return false;
    if (filter === 'mias' && recipe.isAiSuggested) return false;
    if (!q) return true;
    return normalize(recipe.name).includes(q) || (recipe.ingredients ?? []).some((item) => normalize(item).includes(q));
  });

  const requestedId = searchParams.get('receta');
  const requested = recipes.find((recipe) => String(recipe.id) === String(requestedId));
  // En escritorio siempre hay una receta a la vista; en móvil, solo si se eligió una.
  const shown = requested ?? visible[0] ?? null;

  const select = (recipe) => {
    const next = new URLSearchParams(searchParams);
    if (recipe) next.set('receta', recipe.id);
    else next.delete('receta');
    setSearchParams(next, { replace: !recipe });
  };

  const toggleSpeech = (recipe) => {
    if (isSpeaking && speakingMsgId === recipe.id) stop();
    else speak(speechFor(recipe), readVoiceProfile(), recipe.id);
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await recipeService.deleteRecipe(toDelete.id);
      removeRecipeFromCache(toDelete.id);
      if (String(requestedId) === String(toDelete.id)) select(null);
      triggerToast(`«${toDelete.name}» salió de tu recetario.`, 'success');
      setToDelete(null);
    } catch {
      triggerToast('No pudimos eliminar la receta. Inténtalo de nuevo.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  if (loading && recipes.length === 0) return <PageLoader label="Cargando tu recetario…" />;

  const askAi = '/chat?pregunta=' + encodeURIComponent('Dame una receta saludable para hoy, con ingredientes, pasos y su información nutricional.');

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Recetario"
        description="Tus recetas y las que guardaste del asistente, con su etiqueta nutricional."
        actions={
          <>
            <Button to={askAi} variant="ai" icon={Sparkles}>
              Pedir una a la IA
            </Button>
            <Button icon={Plus} onClick={() => setCreating(Date.now())}>
              Crear receta
            </Button>
          </>
        }
      />

      {error && (
        <Notice tone="peligro" icon={CircleAlert} title="No pudimos cargar tus recetas">
          <Button variant="link" onClick={refresh}>
            Reintentar
          </Button>
        </Notice>
      )}

      {recipes.length === 0 && !error ? (
        <Card>
          <EmptyState
            icon={BookOpen}
            title="Tu recetario está vacío"
            description="Crea tu primera receta o pídele una al asistente y guárdala con un clic."
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <Button icon={Plus} onClick={() => setCreating(Date.now())}>
                  Crear receta
                </Button>
                <Button to={askAi} variant="ai" icon={Sparkles}>
                  Pedir una a la IA
                </Button>
              </div>
            }
          />
        </Card>
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(300px,380px)_minmax(0,1fr)]">
          <div className={`flex flex-col gap-3 ${requested ? 'hidden lg:flex' : 'flex'}`}>
            <Input
              id="buscar-receta"
              label="Buscar"
              labelClassName="sr-only"
              icon={Search}
              type="search"
              placeholder="Busca por nombre o ingrediente"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <div className="flex items-center justify-between gap-3">
              <SegmentedControl label="Filtrar recetas" options={FILTERS} value={filter} onChange={setFilter} size="sm" />
              <span className="shrink-0 whitespace-nowrap font-mono text-cifra-sm text-tinta-3" aria-live="polite">
                {visible.length} de {recipes.length}
              </span>
            </div>
            {visible.length > 0 ? (
              <RecipeList recipes={visible} selectedId={shown?.id} onSelect={select} />
            ) : (
              <Card padding="sm">
                <EmptyState
                  icon={Search}
                  title="Sin resultados"
                  description={q ? `No hay recetas con «${query.trim()}» en este filtro.` : 'No hay recetas en este filtro.'}
                  action={
                    <Button
                      variant="secondary"
                      onClick={() => {
                        setQuery('');
                        setFilter('todas');
                      }}
                    >
                      Limpiar búsqueda
                    </Button>
                  }
                />
              </Card>
            )}
          </div>

          {shown && (
            <div className={`lg:sticky lg:top-4 ${requested ? 'block' : 'hidden lg:block'}`}>
              <RecipeDetail
                key={shown.id}
                recipe={shown}
                targets={targets}
                speaking={isSpeaking && speakingMsgId === shown.id}
                onSpeak={() => toggleSpeech(shown)}
                onLog={() => setLogging(shown)}
                onDelete={() => setToDelete(shown)}
                onBack={() => select(null)}
              />
            </div>
          )}
        </div>
      )}

      {creating && (
        <RecipeFormModal
          key={creating}
          open
          title="Crear receta"
          description="Escribe los valores por porción. Los ingredientes y pasos van uno por línea."
          onClose={() => setCreating(null)}
          onSaved={(recipe) => {
            setCreating(null);
            if (recipe?.id) select(recipe);
          }}
        />
      )}

      {logging && <LogRecipeModal recipe={logging} onClose={() => setLogging(null)} />}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="¿Eliminar esta receta?"
        description={toDelete ? `«${toDelete.name}» saldrá de tu recetario. Las comidas ya registradas en tu diario no cambian.` : ''}
        confirmLabel="Eliminar"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
};

export default RecipesPage;
