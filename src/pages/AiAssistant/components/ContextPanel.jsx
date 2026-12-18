import { ArrowUpRight } from 'lucide-react';
import { Button, Card, Chip, MACROS, MacroDot, ProgressBar } from '../../../components/ui';
import { formatKcal, formatMl, formatNumber } from '../../../utils/format';
import { ACTIVITY_LEVELS, BMI_LABELS, bmiCategory, calculateBMI } from '../../../utils/nutrition-math';
import { CONDITIONS, MICRONUTRIENTS, PREFERENCES, optionLabel } from '../../../utils/profile-options';

/** Lo que la IA tiene en cuenta: perfil clínico y el día de hoy (los mismos datos que recibe el backend). */
export function ContextPanel({ profile, totals, targets, waterMl, mealsToday, className }) {
  const bmi = calculateBMI(profile?.weight, profile?.height);
  const activity = ACTIVITY_LEVELS.find((level) => level.id === profile?.activity_level)?.label;
  const conditions = profile?.active_conditions ?? [];
  const micronutrients = profile?.micronutrient_preferences ?? [];

  const facts = [
    { label: 'Edad', value: profile?.age ? `${profile.age} años` : '—' },
    { label: 'Peso', value: profile?.weight ? `${formatNumber(profile.weight, { decimals: 1 })} kg` : '—' },
    { label: 'Estatura', value: profile?.height ? `${formatNumber(profile.height)} cm` : '—' },
    { label: 'IMC', value: Number.isFinite(bmi) ? `${formatNumber(bmi, { decimals: 1 })} · ${BMI_LABELS[bmiCategory(bmi)]}` : '—' },
    { label: 'Actividad', value: activity ?? '—' },
    { label: 'Preferencia', value: profile?.food_preference ? optionLabel(PREFERENCES, profile.food_preference) : 'Ninguna' },
  ];

  return (
    <aside aria-label="Contexto que usa la IA" className={`flex flex-col gap-4 overflow-y-auto ${className ?? ''}`}>
      <Card padding="sm" className="flex flex-col gap-4">
        <div>
          <p className="etiqueta text-tinta-3">Hoy</p>
          <p className="mt-1 font-mono text-cifra-lg">
            {formatNumber(totals.calories)} <span className="text-cuerpo-sm text-tinta-3">/ {formatKcal(targets.targetCalories)}</span>
          </p>
          <ProgressBar value={totals.calories} max={targets.targetCalories} className="mt-2" label="Energía de hoy frente a tu meta" />
          <p className="mt-1.5 text-cuerpo-sm text-tinta-2">
            {mealsToday} {mealsToday === 1 ? 'comida registrada' : 'comidas registradas'} · agua {formatMl(waterMl)}
          </p>
        </div>
        <dl className="flex flex-col gap-2.5">
          {MACROS.map((macro) => (
            <div key={macro.id} className="flex flex-col gap-1">
              <div className="flex items-baseline justify-between text-cuerpo-sm">
                <dt className="flex items-center gap-2 text-tinta-2">
                  <MacroDot macro={macro.macro} />
                  {macro.label}
                </dt>
                <dd className="font-mono text-cifra-sm">
                  {formatNumber(totals[macro.id])}/{formatNumber(targets[macro.goal])} g
                </dd>
              </div>
              <ProgressBar value={totals[macro.id]} max={targets[macro.goal]} tone={macro.macro} size="sm" label={`${macro.label} de hoy`} />
            </div>
          ))}
        </dl>
      </Card>

      <Card padding="sm" className="flex flex-col gap-4">
        <p className="etiqueta text-tinta-3">Tu perfil clínico</p>
        <dl className="grid grid-cols-2 gap-x-3 gap-y-3">
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt className="text-cifra-sm text-tinta-3">{fact.label}</dt>
              <dd className="text-cuerpo-sm font-medium text-tinta">{fact.value}</dd>
            </div>
          ))}
        </dl>
        {conditions.length > 0 && (
          <div className="flex flex-col gap-2">
            <p className="text-cifra-sm text-tinta-3">Condiciones</p>
            <div className="flex flex-wrap gap-1.5">
              {conditions.map((condition) => (
                <Chip key={condition} tone="aviso">
                  {optionLabel(CONDITIONS, condition)}
                </Chip>
              ))}
            </div>
          </div>
        )}
        {micronutrients.length > 0 && (
          <div className="flex flex-col gap-2">
            <p className="text-cifra-sm text-tinta-3">Micronutrientes a priorizar</p>
            <div className="flex flex-wrap gap-1.5">
              {micronutrients.map((item) => (
                <Chip key={item} tone="marca">
                  {optionLabel(MICRONUTRIENTS, item)}
                </Chip>
              ))}
            </div>
          </div>
        )}
        <Button to="/profile" variant="link" iconRight={ArrowUpRight} className="self-start">
          Editar perfil clínico
        </Button>
      </Card>
    </aside>
  );
}
