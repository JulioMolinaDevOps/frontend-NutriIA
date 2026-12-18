import { ArrowRight, BookOpen, ChevronRight, GlassWater, RotateCcw, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import bowlImage from '../../../assets/bowl-mediterraneo.webp';
import { Badge, Button, Card, CardHeader, FoodTile, IconButton, NutritionLabel, RangeBar } from '../../../components/ui';
import { formatKcal, formatMl, formatNumber } from '../../../utils/format';
import { ACTIVITY_LEVELS, BMI_LABELS, GLASS_ML, bmiCategory, calculateBMI, percentOf } from '../../../utils/nutrition-math';
import { cn } from '../../../utils/cn';

/** Etiqueta nutricional del día con el % de cada meta. */
export function DayLabelCard({ totals, targets, waterMl, activityLevel }) {
  const activity = ACTIVITY_LEVELS.find((level) => level.id === activityLevel)?.adjective ?? 'moderada';
  const rows = [
    { key: 'kcal', label: 'Energía', value: formatKcal(totals.calories), percent: percentOf(totals.calories, targets.targetCalories), emphasis: true, over: totals.calories > targets.targetCalories },
    { key: 'p', label: 'Proteína', macro: 'proteina', value: `${formatNumber(totals.proteins)} g`, percent: percentOf(totals.proteins, targets.proteinGoal) },
    { key: 'c', label: 'Carbohidratos', macro: 'carbohidratos', value: `${formatNumber(totals.carbs)} g`, percent: percentOf(totals.carbs, targets.carbsGoal), over: totals.carbs > targets.carbsGoal },
    { key: 'g', label: 'Grasas', macro: 'grasas', value: `${formatNumber(totals.fats)} g`, percent: percentOf(totals.fats, targets.fatsGoal), over: totals.fats > targets.fatsGoal },
    { key: 'agua', label: 'Agua', macro: 'agua', value: formatMl(waterMl), percent: percentOf(waterMl, targets.waterGoalMl) },
  ];
  return (
    <Card aria-label="Etiqueta del día">
      <NutritionLabel
        title="Etiqueta del día"
        rows={rows}
        footnote={`Meta: ${formatKcal(targets.targetCalories)} · P ${targets.proteinGoal} g · C ${targets.carbsGoal} g · G ${targets.fatsGoal} g. Harris-Benedict con actividad ${activity}.`}
      />
    </Card>
  );
}

/** Hidratación en banda salvia: vasos de 250 ml. */
export function HydrationCard({ waterMl, goalMl, onAdd, onReset }) {
  const glasses = Math.floor(waterMl / GLASS_ML);
  const total = Math.max(8, Math.ceil(goalMl / GLASS_ML));
  const missing = Math.max(goalMl - waterMl, 0);
  const missingGlasses = Math.ceil(missing / GLASS_ML);
  return (
    <Card tone="salvia" className="flex flex-col gap-4" aria-labelledby="hidratacion">
      <CardHeader id="hidratacion" title="Hidratación" meta={`${formatNumber(waterMl)} / ${formatMl(goalMl)}`} />
      <div role="img" aria-label={`${glasses} de ${total} vasos de agua`} className="grid grid-cols-8 gap-1.5">
        {Array.from({ length: total }, (_, index) => (
          <span
            key={index}
            className={cn('h-16 rounded-[6px_6px_12px_12px]', index < glasses ? 'bg-agua' : 'border border-linea-fuerte/40 bg-superficie')}
          />
        ))}
      </div>
      <p className="text-cuerpo-sm text-tinta-2">
        {missing > 0
          ? `Te faltan ${formatMl(missing)}: ${missingGlasses === 1 ? 'un vaso' : `unos ${missingGlasses} vasos`} de 250 ml.`
          : 'Cumpliste tu meta de agua de hoy.'}
      </p>
      <div className="mt-auto flex gap-2">
        <Button variant="primary" icon={GlassWater} block onClick={onAdd}>
          Añadir vaso · 250 ml
        </Button>
        <IconButton label="Reiniciar el agua de hoy" icon={RotateCcw} variant="outline" onClick={onReset} />
      </div>
    </Card>
  );
}

/** Camino a la meta de peso: proyección calculada con el ajuste diario (no un historial inventado). */
export function GoalCard({ profile, targets }) {
  const weight = Number(profile?.weight) || targets.weight;
  const target = Number(profile?.target_weight) || weight;
  const diff = target - weight;
  const bmi = calculateBMI(weight, profile?.height ?? targets.height);
  const weeklyKg = Math.abs(targets.adjustment) * 7 / 7700;
  const weeks = targets.objective !== 'maintain' && weeklyKg > 0 ? Math.ceil(Math.abs(diff) / weeklyKg) : 0;

  const points = [];
  const steps = Math.max(weeks, 1);
  for (let index = 0; index <= 4; index += 1) {
    const ratio = index / 4;
    points.push({ x: 8 + ratio * 304, y: weeks ? weight + diff * ratio : weight });
  }
  const values = points.map((point) => point.y);
  const min = Math.min(...values, target) - 0.5;
  const max = Math.max(...values, target) + 0.5;
  const toY = (value) => 74 - ((value - min) / (max - min || 1)) * 60;

  return (
    <Card className="flex flex-col gap-3" aria-labelledby="meta-peso">
      <CardHeader
        id="meta-peso"
        title="Camino a tu meta"
        meta={targets.objective === 'maintain' ? 'mantener' : `${weeks} sem. aprox.`}
      />
      <p className="font-mono text-cifra-lg">
        {formatNumber(weight, { decimals: 1 })} <span className="text-cuerpo-sm text-tinta-3">kg · meta {formatNumber(target, { decimals: 1 })}</span>
      </p>
      {targets.objective !== 'maintain' ? (
        <>
          <svg viewBox="0 0 320 84" className="h-[84px] w-full" role="img" aria-label={`Proyección: de ${formatNumber(weight, { decimals: 1 })} a ${formatNumber(target, { decimals: 1 })} kg en unas ${steps} semanas con el ajuste actual`}>
            <line x1="0" x2="320" y1={toY(target)} y2={toY(target)} className="stroke-linea" strokeDasharray="4 4" strokeWidth="1" />
            <polyline points={points.map((point) => `${point.x},${toY(point.y)}`).join(' ')} fill="none" className="stroke-marca" strokeWidth="2.5" strokeDasharray="6 5" strokeLinecap="round" />
            <circle cx={points[0].x} cy={toY(points[0].y)} r="5" className="fill-lima stroke-marca" strokeWidth="2" />
            <circle cx={points[4].x} cy={toY(points[4].y)} r="4" className="fill-superficie stroke-marca" strokeWidth="2" />
          </svg>
          <p className="text-cuerpo-sm text-tinta-2">
            Con {targets.adjustment > 0 ? '+' : '−'}{formatNumber(Math.abs(targets.adjustment))} kcal diarias, un ritmo estimado de {formatNumber(weeklyKg, { decimals: 1 })} kg por semana.
          </p>
        </>
      ) : (
        <p className="text-cuerpo-sm text-tinta-2">Tu objetivo es mantener el peso: tu meta energética iguala tu gasto total.</p>
      )}
      {Number.isFinite(bmi) && (
        <div className="flex flex-col gap-2 border-t border-linea pt-3">
          <div className="flex items-baseline justify-between">
            <span className="text-cuerpo-sm text-tinta-2">IMC</span>
            <span className="font-mono text-cifra">
              {formatNumber(bmi, { decimals: 1 })} <span className="text-cifra-sm text-tinta-3">{BMI_LABELS[bmiCategory(bmi)]}</span>
            </span>
          </div>
          <RangeBar label="IMC" value={bmi} min={15} max={35} low={18.5} high={24.9} format={(n) => formatNumber(n, { decimals: 1 })} />
        </div>
      )}
    </Card>
  );
}

/** Acceso al recetario: las tres recetas más recientes del usuario. */
export function RecipesCard({ recipes }) {
  const recent = recipes.slice(0, 3);
  return (
    <Card padding="none" className="flex flex-col overflow-hidden" aria-labelledby="recetario-panel">
      <div className="relative h-28">
        <img src={bowlImage} alt="" className="size-full object-cover" loading="lazy" width="1024" height="1024" />
        <Badge tone="lima" icon={BookOpen} className="absolute left-4 top-4">
          Recetario
        </Badge>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="recetario-panel" className="text-titulo-3 font-semibold">
            Tus recetas
          </h2>
          {recipes.length > 0 && <span className="font-mono text-cifra-sm text-tinta-3">{recipes.length} guardadas</span>}
        </div>
        {recent.length > 0 ? (
          <ul className="-mx-2 flex flex-col">
            {recent.map((recipe) => (
              <li key={recipe.id}>
                <Link
                  to={`/recipes?receta=${encodeURIComponent(recipe.id)}`}
                  className="group flex items-center gap-3 rounded-widget px-2 py-1.5 transition-colors hover:bg-superficie-2"
                >
                  <FoodTile name={recipe.name} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-cuerpo-sm font-medium" title={recipe.name}>
                      {recipe.name}
                    </span>
                    <span className="flex items-center gap-1.5 font-mono text-cifra-sm text-tinta-3">
                      {formatKcal(recipe.calories)}
                      {recipe.isAiSuggested && (
                        <span className="inline-flex items-center gap-1 text-pomelo-tinta">
                          <Sparkles size={12} strokeWidth={2} aria-hidden="true" />
                          IA
                        </span>
                      )}
                    </span>
                  </span>
                  <ChevronRight size={16} strokeWidth={2} aria-hidden="true" className="shrink-0 text-tinta-3 transition-colors group-hover:text-marca" />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-cuerpo-sm text-tinta-2">Pide una receta al asistente y guárdala con un clic, o crea la tuya.</p>
        )}
        <Link to="/recipes" className="mt-auto inline-flex items-center gap-1.5 pt-2 text-boton font-semibold text-marca hover:underline">
          Abrir recetario
          <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
        </Link>
      </div>
    </Card>
  );
}
