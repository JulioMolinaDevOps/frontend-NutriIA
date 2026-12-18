import { Card, Chip } from '../../../components/ui';
import { formatKcal, formatNumber } from '../../../utils/format';
import { ACTIVITY_LEVELS } from '../../../utils/nutrition-math';
import { CONDITIONS, MICRONUTRIENTS, PREFERENCES, optionLabel } from '../../../utils/profile-options';

const grams = (value, fallback) => {
  const number = parseInt(value, 10);
  return formatNumber(Number.isFinite(number) ? number : fallback);
};

/** Datos con los que se generó el plan: los que devuelve el backend y los del perfil clínico. */
export function PlanParameters({ goals, profile, targets }) {
  const activity = ACTIVITY_LEVELS.find((level) => level.id === (goals?.activityLevel ?? profile?.activity_level));
  const preference = goals?.foodPreference ?? profile?.food_preference;
  const conditions = profile?.active_conditions ?? [];
  const micronutrients = profile?.micronutrient_preferences ?? [];

  const facts = [
    { label: 'Meta diaria', value: formatKcal(goals?.dailyCalories ?? targets.targetCalories), mono: true },
    {
      label: 'Macronutrientes',
      value: `P ${grams(goals?.macros?.proteins, targets.proteinGoal)} · C ${grams(goals?.macros?.carbs, targets.carbsGoal)} · G ${grams(goals?.macros?.fats, targets.fatsGoal)} g`,
      mono: true,
      wide: true,
    },
    { label: 'Objetivo', value: goals?.goalText ?? '—' },
    { label: 'Actividad', value: activity?.label ?? '—' },
    { label: 'Preferencia', value: preference ? optionLabel(PREFERENCES, preference) : 'Ninguna' },
  ];

  return (
    <Card tone="salvia" aria-labelledby="parametros-plan" className="flex flex-col gap-5">
      <h2 id="parametros-plan" className="text-titulo-3 font-semibold">
        Generado con tu perfil
      </h2>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)_minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1.1fr)]">
        {facts.map((fact) => (
          <div key={fact.label} className={fact.wide ? 'col-span-2 flex flex-col gap-1 lg:col-span-1' : 'flex flex-col gap-1'}>
            <dt className="etiqueta text-tinta-3">{fact.label}</dt>
            <dd className={fact.mono ? 'font-mono text-cifra text-tinta' : 'text-cuerpo font-semibold text-tinta'}>{fact.value}</dd>
          </div>
        ))}
      </dl>
      {(conditions.length > 0 || micronutrients.length > 0) && (
        <div className="flex flex-col gap-3 border-t border-linea pt-4 sm:flex-row sm:gap-8">
          {conditions.length > 0 && (
            <div className="flex flex-col gap-2">
              <p className="etiqueta text-tinta-3">Condiciones que considera</p>
              <div className="flex flex-wrap gap-1.5">
                {conditions.map((condition) => (
                  <Chip key={condition}>{optionLabel(CONDITIONS, condition)}</Chip>
                ))}
              </div>
            </div>
          )}
          {micronutrients.length > 0 && (
            <div className="flex flex-col gap-2">
              <p className="etiqueta text-tinta-3">Micronutrientes a priorizar</p>
              <div className="flex flex-wrap gap-1.5">
                {micronutrients.map((item) => (
                  <Chip key={item}>{optionLabel(MICRONUTRIENTS, item)}</Chip>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
