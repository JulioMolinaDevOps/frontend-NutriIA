import { useMemo, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNutrition } from '../../context/NutritionContext';
import { useNotificationSystem } from '../../context/NotificationContext';
import { useShell } from '../../components/layout/ShellContext';
import { useRecipes } from '../../hooks/useRecipes';
import { ConfirmDialog, PageLoader } from '../../components/ui';
import { getDailyAlerts } from '../../utils/alerts';
import { MOMENT_ORDER, getMoment, suggestMomentForHour } from '../../utils/foods';
import { greetingFor } from '../../utils/format';
import { GLASS_ML, percentOf } from '../../utils/nutrition-math';
import { nextPlanSuggestion } from '../../utils/plan';
import { HeroBand } from './components/HeroBand';
import { NextStepCard } from './components/NextStepCard';
import { AlertsCard } from './components/AlertsCard';
import { DayMealsCard } from './components/DayMealsCard';
import { DayLabelCard, GoalCard, HydrationCard, RecipesCard } from './components/SideCards';

const Dashboard = () => {
  const { user } = useAuth();
  const {
    userProfile, loadingProfile, loadingMeals, todayMeals, dailyTotals, targets,
    waterMl, addWater, resetWater, planData, addMeal, deleteMeal,
  } = useNutrition();
  const { triggerToast } = useNotificationSystem();
  const { openMealForm } = useShell();
  const { recipes } = useRecipes();
  const [mealToDelete, setMealToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [logging, setLogging] = useState(false);

  const alerts = useMemo(() => getDailyAlerts(dailyTotals, targets, waterMl), [dailyTotals, targets, waterMl]);
  const suggestion = useMemo(() => nextPlanSuggestion(planData, todayMeals), [planData, todayMeals]);
  const nextMoment = useMemo(() => {
    const logged = new Set(todayMeals.map((meal) => getMoment(meal.type).id));
    const current = suggestMomentForHour();
    return MOMENT_ORDER.slice(MOMENT_ORDER.indexOf(current)).find((moment) => !logged.has(moment)) ?? current;
  }, [todayMeals]);

  if (loadingProfile || loadingMeals) return <PageLoader label="Cargando tu día…" />;

  const firstName = (userProfile?.name || user?.name || '').trim().split(/\s+/)[0] || 'te damos la bienvenida';
  const percent = percentOf(dailyTotals.calories, targets.targetCalories);
  const hasPlan = Object.keys(planData?.weeklyPlan ?? {}).length > 0;

  const handleLogSuggestion = async () => {
    if (!suggestion) return;
    setLogging(true);
    try {
      await addMeal({
        type: suggestion.moment,
        name: suggestion.name,
        calories: suggestion.calories,
        proteins: suggestion.proteins,
        carbs: suggestion.carbs,
        fats: suggestion.fats,
      });
      triggerToast(`«${suggestion.name}» quedó en tu diario.`, 'success');
    } catch {
      triggerToast('No pudimos registrar la comida del plan. Inténtalo de nuevo.', 'error');
    } finally {
      setLogging(false);
    }
  };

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
      <HeroBand
        name={firstName}
        greeting={greetingFor()}
        totals={dailyTotals}
        targets={targets}
        waterMl={waterMl}
        percent={percent}
        nextMoment={nextMoment}
        onRegister={() => openMealForm({ type: nextMoment })}
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <NextStepCard
          suggestion={suggestion}
          alerts={alerts}
          consumed={dailyTotals.calories}
          goal={targets.targetCalories}
          hasPlan={hasPlan}
          onLogSuggestion={handleLogSuggestion}
          logging={logging}
        />
        <DayLabelCard totals={dailyTotals} targets={targets} waterMl={waterMl} activityLevel={userProfile?.activity_level} />
        <AlertsCard alerts={alerts} />
      </div>

      <DayMealsCard
        meals={todayMeals}
        onAdd={(type) => openMealForm({ type })}
        onEdit={(meal) => openMealForm({ meal })}
        onDelete={setMealToDelete}
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <HydrationCard
          waterMl={waterMl}
          goalMl={targets.waterGoalMl}
          onAdd={() => {
            addWater(GLASS_ML);
            triggerToast('Vaso de agua registrado.', 'success');
          }}
          onReset={() => {
            resetWater();
            triggerToast('Reiniciaste el agua de hoy.', 'info');
          }}
        />
        <GoalCard profile={userProfile} targets={targets} />
        <RecipesCard recipes={recipes} />
      </div>

      <ConfirmDialog
        open={Boolean(mealToDelete)}
        title="¿Eliminar esta comida?"
        description={mealToDelete ? `«${mealToDelete.name}» saldrá de tu diario y de tus totales de hoy.` : ''}
        confirmLabel="Eliminar"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setMealToDelete(null)}
      />
    </div>
  );
};

export default Dashboard;
