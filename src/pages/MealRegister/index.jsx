import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CalendarClock, NotebookPen, Plus } from 'lucide-react';
import { useNutrition } from '../../context/NutritionContext';
import { useNotificationSystem } from '../../context/NotificationContext';
import { useShell } from '../../components/layout/ShellContext';
import { useRecipes } from '../../hooks/useRecipes';
import { Badge, Button, Card, ConfirmDialog, EmptyState, Notice, PageHeader, PageLoader } from '../../components/ui';
import { capitalize, formatDayLabel, isSameDay } from '../../utils/format';
import { sumMeals } from '../../utils/nutrition-math';
import { dateKey, parseDateKey } from '../../utils/water';
import { WeekStrip } from './components/WeekStrip';
import { DaySummary } from './components/DaySummary';
import { MealTable } from './components/MealTable';
import { RecipeDetailModal } from './components/RecipeDetailModal';

const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
const addDays = (date, days) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

/** Acepta AAAA-MM-DD (local) y, por compatibilidad, cualquier fecha que entienda Date. */
function readDateParam(value) {
  if (!value) return null;
  const parsed = parseDateKey(value) ?? new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : startOfDay(parsed);
}

const MealRegister = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { meals, loadingMeals, deleteMeal, targets } = useNutrition();
  const { openMealForm } = useShell();
  const { recipes } = useRecipes();
  const { triggerToast } = useNotificationSystem();
  const [mealToDelete, setMealToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [recipeToShow, setRecipeToShow] = useState(null);

  const today = startOfDay(new Date());
  const requested = readDateParam(searchParams.get('date'));
  const selected = requested && requested <= today ? requested : today;
  const isToday = isSameDay(selected, today);
  const dayLabel = formatDayLabel(selected);

  const selectDay = (date) => {
    const next = new URLSearchParams(searchParams);
    if (isSameDay(date, today)) next.delete('date');
    else next.set('date', dateKey(date));
    setSearchParams(next, { replace: true });
  };

  // ?add=true y ?edit=<id> abren la hoja una sola vez y luego se retiran de la URL.
  useEffect(() => {
    const add = searchParams.get('add');
    const editId = searchParams.get('edit');
    if (!add && !editId) return;
    if (editId && loadingMeals) return;

    const next = new URLSearchParams(searchParams);
    next.delete('add');
    next.delete('edit');
    if (editId) {
      const meal = meals.find((item) => String(item.id) === String(editId));
      if (meal) {
        const day = startOfDay(new Date(meal.created_at));
        if (isSameDay(day, new Date())) next.delete('date');
        else next.set('date', dateKey(day));
        openMealForm({ meal });
      } else {
        triggerToast('No encontramos esa comida en tu diario.', 'error');
      }
    } else {
      openMealForm();
    }
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams, loadingMeals, meals, openMealForm, triggerToast]);

  // Derivados de la URL y de las comidas: cálculo barato que no necesita memorizarse.
  const dayMeals = meals.filter((meal) => meal.created_at && isSameDay(meal.created_at, selected));
  const totals = sumMeals(dayMeals);
  const windowEnd = addDays(selected, 3) > today ? today : addDays(selected, 3);
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = addDays(windowEnd, index - 6);
    const items = meals.filter((meal) => meal.created_at && isSameDay(meal.created_at, date));
    return { date, calories: sumMeals(items).calories, count: items.length };
  });

  if (loadingMeals) return <PageLoader label="Cargando tu diario…" />;

  const confirmDelete = async () => {
    if (!mealToDelete) return;
    setDeleting(true);
    try {
      await deleteMeal(mealToDelete.id);
      triggerToast(`«${mealToDelete.name}» se eliminó del diario.`, 'success');
      setMealToDelete(null);
    } catch {
      triggerToast('No pudimos eliminar la comida. Inténtalo de nuevo.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Diario"
        description="Todo lo que comes, por momento del día, frente a tu meta."
        actions={
          <Button icon={Plus} onClick={() => openMealForm()}>
            Registrar comida
          </Button>
        }
      />

      <WeekStrip
        days={days}
        selected={selected}
        goal={targets.targetCalories}
        onSelect={selectDay}
        onPrev={() => selectDay(addDays(selected, -1))}
        onNext={() => selectDay(addDays(selected, 1))}
        canNext={!isToday}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-3 font-display text-titulo-2 font-medium">
          {capitalize(dayLabel)}
          {isToday && <Badge tone="lima">Hoy</Badge>}
        </h2>
        {!isToday && (
          <Button variant="link" onClick={() => selectDay(today)}>
            Volver a hoy
          </Button>
        )}
      </div>

      {!isToday && (
        <Notice tone="info" icon={CalendarClock}>
          Estás viendo un día anterior. Lo que registres ahora se guarda con la fecha y hora actuales; aquí puedes corregir o eliminar lo de ese día.
        </Notice>
      )}

      <DaySummary totals={totals} targets={targets} />

      {dayMeals.length > 0 ? (
        <MealTable
          meals={dayMeals}
          recipes={recipes}
          dayLabel={dayLabel}
          canAdd={isToday}
          onAdd={(type) => openMealForm({ type })}
          onEdit={(meal) => openMealForm({ meal })}
          onDelete={setMealToDelete}
          onShowRecipe={setRecipeToShow}
        />
      ) : (
        <Card>
          <EmptyState
            icon={NotebookPen}
            title={isToday ? 'Aún no registras comidas hoy' : 'Sin registros este día'}
            description={isToday ? 'Empieza por la primera comida del día: tarda menos de un minuto.' : `No hay comidas guardadas el ${dayLabel}.`}
            action={
              isToday ? (
                <Button icon={Plus} onClick={() => openMealForm()}>
                  Registrar comida
                </Button>
              ) : (
                <Button variant="secondary" onClick={() => selectDay(today)}>
                  Volver a hoy
                </Button>
              )
            }
          />
        </Card>
      )}

      <RecipeDetailModal recipe={recipeToShow} targets={targets} onClose={() => setRecipeToShow(null)} />

      <ConfirmDialog
        open={Boolean(mealToDelete)}
        title="¿Eliminar esta comida?"
        description={mealToDelete ? `«${mealToDelete.name}» saldrá de tu diario y de los totales de ese día.` : ''}
        confirmLabel="Eliminar"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setMealToDelete(null)}
      />
    </div>
  );
};

export default MealRegister;
