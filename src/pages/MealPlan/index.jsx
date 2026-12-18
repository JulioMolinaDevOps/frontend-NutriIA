import { useState } from 'react';
import { CalendarRange, Info, Sparkles } from 'lucide-react';
import { useNutrition } from '../../context/NutritionContext';
import { useNotificationSystem } from '../../context/NotificationContext';
import { useRecipes, findRecipeByName } from '../../hooks/useRecipes';
import { Badge, Button, Card, ConfirmDialog, EmptyState, Notice, PageHeader, PageLoader, ProgressBar, TabList } from '../../components/ui';
import { capitalize, formatDayLabel, formatKcal, formatNumber, isSameDay } from '../../utils/format';
import { PLAN_DAYS, dateForPlanDay, planCompliance, planDayFor } from '../../utils/plan';
import { PlanParameters } from './components/PlanParameters';
import { PlanMealRow } from './components/PlanMealRow';

const SHORT_DAYS = { Lunes: 'Lun', Martes: 'Mar', Miércoles: 'Mié', Jueves: 'Jue', Viernes: 'Vie', Sábado: 'Sáb', Domingo: 'Dom' };

const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

function dayTotals(dayPlan, items) {
  if (dayPlan?.totals?.calories) return dayPlan.totals;
  return items.reduce(
    (acc, item) => ({
      calories: acc.calories + item.calories,
      proteins: acc.proteins + item.proteins,
      carbs: acc.carbs + item.carbs,
      fats: acc.fats + item.fats,
    }),
    { calories: 0, proteins: 0, carbs: 0, fats: 0 }
  );
}

const MealPlan = () => {
  const { planData, loadingPlan, generateNewPlan, meals, addMeal, userProfile, targets } = useNutrition();
  const { triggerToast } = useNotificationSystem();
  const { recipes } = useRecipes();
  const [activeDay, setActiveDay] = useState(() => planDayFor());
  const [generating, setGenerating] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [loggingMoment, setLoggingMoment] = useState(null);

  const hasPlan = Object.keys(planData?.weeklyPlan ?? {}).length > 0;
  if (loadingPlan && !hasPlan && !generating) return <PageLoader label="Cargando tu plan…" />;

  const today = startOfDay(new Date());
  const dayDate = dateForPlanDay(activeDay, today);
  const dayState = isSameDay(dayDate, today) ? 'today' : dayDate < today ? 'past' : 'future';
  const dayMeals = meals.filter((meal) => meal.created_at && isSameDay(meal.created_at, dayDate));
  const compliance = planCompliance(planData, activeDay, dayMeals);
  const totals = dayTotals(planData?.weeklyPlan?.[activeDay], compliance.items);

  const tabs = PLAN_DAYS.map((day) => {
    const date = dateForPlanDay(day, today);
    const calories = dayTotals(planData?.weeklyPlan?.[day], planCompliance(planData, day, []).items).calories;
    return { id: day, label: `${SHORT_DAYS[day]} ${date.getDate()}`, meta: calories ? `${formatNumber(calories)} kcal` : '—' };
  });

  const generate = async () => {
    setConfirmOpen(false);
    setGenerating(true);
    try {
      await generateNewPlan();
      triggerToast('Tu plan semanal está listo.', 'success');
    } catch {
      triggerToast('No pudimos generar el plan. Inténtalo de nuevo en unos minutos.', 'error');
    } finally {
      setGenerating(false);
    }
  };

  const logMeal = async (item) => {
    setLoggingMoment(item.moment);
    try {
      await addMeal({ type: item.moment, name: item.name, calories: item.calories, proteins: item.proteins, carbs: item.carbs, fats: item.fats });
      triggerToast(`«${item.name}» quedó en tu diario.`, 'success');
    } catch {
      triggerToast('No pudimos registrar la comida. Inténtalo de nuevo.', 'error');
    } finally {
      setLoggingMoment(null);
    }
  };

  const generateButton = (
    <Button variant="ai-solid" icon={Sparkles} loading={generating} onClick={() => (hasPlan ? setConfirmOpen(true) : generate())}>
      {generating ? 'Generando plan…' : hasPlan ? 'Regenerar plan con IA' : 'Generar plan con IA'}
    </Button>
  );

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Plan semanal"
        description="Siete días de comidas ajustadas a tu meta. Registra cada una con un clic y pregúntale a la IA por qué te la propone."
        actions={hasPlan ? generateButton : null}
      />

      {generating && (
        <Notice tone="ia" icon={Sparkles} role="status">
          La IA está armando tu semana con tu perfil. Puede tardar hasta un minuto.
        </Notice>
      )}

      {!hasPlan ? (
        <Card>
          <EmptyState
            icon={CalendarRange}
            title="Aún no tienes un plan semanal"
            description={`La IA arma siete días de comidas para tu meta de ${formatKcal(targets.targetCalories)}, con tus condiciones y preferencias.`}
            action={generateButton}
          />
        </Card>
      ) : (
        <>
          <PlanParameters goals={planData.userGoals} profile={userProfile} targets={targets} />

          <TabList label="Días de la semana" tabs={tabs} value={activeDay} onChange={setActiveDay} idPrefix="dia-plan" />

          <section id="dia-plan-panel" role="tabpanel" aria-labelledby={`dia-plan-${activeDay}`} className="flex flex-col gap-4">
            <Card padding="none" className="overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-linea px-5 py-4 sm:px-6">
                <div className="flex flex-col gap-1">
                  <h2 className="flex items-center gap-2.5 font-display text-titulo-2 font-medium">
                    {capitalize(formatDayLabel(dayDate))}
                    {dayState === 'today' && <Badge tone="lima">Hoy</Badge>}
                  </h2>
                  <p className="font-mono text-cifra-sm text-tinta-3">
                    {formatKcal(totals.calories)} · P {formatNumber(totals.proteins)} · C {formatNumber(totals.carbs)} · G {formatNumber(totals.fats)}
                  </p>
                </div>
                <div className="flex w-full max-w-xs flex-col gap-1.5">
                  {dayState === 'future' ? (
                    <p className="text-cuerpo-sm text-tinta-2">Día por venir: podrás registrar sus comidas ese día.</p>
                  ) : (
                    <>
                      <div className="flex items-baseline justify-between text-cuerpo-sm">
                        <span className="text-tinta-2">Cumplimiento del plan</span>
                        <span className="font-mono text-cifra-sm font-semibold">
                          {compliance.done}/{compliance.total} · {compliance.percent} %
                        </span>
                      </div>
                      <ProgressBar value={compliance.done} max={compliance.total || 1} label={`Cumplimiento: ${compliance.done} de ${compliance.total} comidas`} />
                    </>
                  )}
                </div>
              </div>
              <ul>
                {compliance.items.map((item) => (
                  <PlanMealRow
                    key={`${activeDay}-${item.moment}`}
                    item={item}
                    recipe={findRecipeByName(recipes, item.name)}
                    targets={targets}
                    dayState={dayState}
                    logging={loggingMoment === item.moment}
                    onLog={() => logMeal(item)}
                  />
                ))}
              </ul>
            </Card>
          </section>

          <Notice tone="info" icon={Info}>
            Las cantidades son estimaciones generadas por IA a partir de tu perfil. Si tienes una condición médica, valida el plan con tu profesional de salud.
          </Notice>
        </>
      )}

      <ConfirmDialog
        open={confirmOpen}
        title="¿Generar un plan nuevo?"
        description="La IA reemplazará el plan de esta semana. Tus comidas registradas en el diario no cambian."
        confirmLabel="Generar plan"
        tone="primary"
        onConfirm={generate}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
};

export default MealPlan;
