import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChartNoAxesColumn, Plus } from 'lucide-react';
import { useNutrition } from '../../context/NutritionContext';
import { useShell } from '../../components/layout/ShellContext';
import { Button, Card, EmptyState, PageHeader, PageLoader, SegmentedControl } from '../../components/ui';
import { formatKcal, formatMl, formatNumber } from '../../utils/format';
import { dailySeries, macroEnergyShare, micronutrientSources, periodSummary, sealCounts } from '../../utils/stats';
import { getWaterHistory } from '../../utils/water';
import { EnergyChart, MacrosChart, WaterChart } from './components/Charts';
import { EnergySplitCard, KpiCard, MicronutrientsCard, SealsCard } from './components/StatCards';

const PERIODS = [
  { value: 7, label: '7 días' },
  { value: 14, label: '14 días' },
  { value: 30, label: '30 días' },
];

const Statistics = () => {
  const navigate = useNavigate();
  const { meals, loadingMeals, targets, userProfile } = useNutrition();
  const { openMealForm } = useShell();
  const [days, setDays] = useState(7);

  if (loadingMeals) return <PageLoader label="Calculando tus estadísticas…" />;

  const today = new Date();
  const series = dailySeries(meals, days, today);
  const summary = periodSummary(series, targets);
  const share = macroEnergyShare({ proteins: summary.avgProteins, carbs: summary.avgCarbs, fats: summary.avgFats });
  const seals = sealCounts(series, targets);
  const water = getWaterHistory(days, today);
  const waterDays = water.filter((day) => day.ml !== null);
  const avgWater = waterDays.length ? Math.round(waterDays.reduce((acc, day) => acc + day.ml, 0) / waterDays.length) : 0;
  const periodMeals = meals.filter((meal) => meal.created_at && new Date(meal.created_at) >= series[0].date);
  const prioritized = userProfile?.micronutrient_preferences ?? [];
  const micronutrients = micronutrientSources(periodMeals, prioritized.length ? prioritized : undefined);
  const hasData = summary.loggedDays > 0;

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Estadísticas"
        description="Tu tendencia con tus registros reales: energía, macros, sellos e hidratación."
        actions={<SegmentedControl label="Periodo" options={PERIODS} value={days} onChange={setDays} />}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Energía promedio"
          value={hasData ? formatNumber(summary.avgCalories) : '—'}
          unit="kcal/día"
          progress={hasData ? { value: summary.avgCalories, max: targets.targetCalories, tone: 'marca', label: 'Energía promedio frente a la meta' } : null}
          detail={`Meta ${formatKcal(targets.targetCalories)} · ${summary.loggedDays} de ${summary.days} días con registros`}
        />
        <KpiCard
          label="Días sobre la meta"
          value={formatNumber(summary.overDays)}
          unit={summary.overDays === 1 ? 'día' : 'días'}
          detail={hasData ? `${summary.withinDays} ${summary.withinDays === 1 ? 'día' : 'días'} dentro de la meta` : 'Sin días registrados en el periodo'}
        />
        <KpiCard
          label="Proteína promedio"
          value={hasData ? formatNumber(summary.avgProteins) : '—'}
          unit="g/día"
          progress={hasData ? { value: summary.avgProteins, max: targets.proteinGoal, tone: 'proteina', label: 'Proteína promedio frente a la meta' } : null}
          detail={`Meta ${formatNumber(targets.proteinGoal)} g al día`}
        />
        <KpiCard
          label="Agua promedio"
          value={waterDays.length ? formatNumber(avgWater) : '—'}
          unit="ml/día"
          progress={waterDays.length ? { value: avgWater, max: targets.waterGoalMl, tone: 'agua', label: 'Agua promedio frente a la meta' } : null}
          detail={`Meta ${formatMl(targets.waterGoalMl)} · ${waterDays.length} ${waterDays.length === 1 ? 'día' : 'días'} con dato`}
        />
      </div>

      {!hasData ? (
        <Card>
          <EmptyState
            icon={ChartNoAxesColumn}
            title="Aún no hay comidas en este periodo"
            description="Registra lo que comes durante unos días y aquí verás tu tendencia, tus sellos y tu reparto de macros."
            action={
              <Button icon={Plus} onClick={() => openMealForm()}>
                Registrar comida
              </Button>
            }
          />
        </Card>
      ) : (
        <>
          <div className="grid gap-5 xl:grid-cols-3">
            <div className="xl:col-span-2">
              <EnergyChart series={series} goal={targets.targetCalories} onSelectDay={(day) => day?.key && navigate(`/meals?date=${day.key}`)} />
            </div>
            <SealsCard counts={seals} loggedDays={summary.loggedDays} />
          </div>
          <div className="grid gap-5 xl:grid-cols-3">
            <div className="xl:col-span-2">
              <MacrosChart series={series} />
            </div>
            <EnergySplitCard share={share} hasData={hasData} />
          </div>
        </>
      )}

      <div className="grid gap-5 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <WaterChart history={water} goal={targets.waterGoalMl} />
        </div>
        <MicronutrientsCard items={micronutrients} prioritized={prioritized.length > 0} />
      </div>
    </div>
  );
};

export default Statistics;
