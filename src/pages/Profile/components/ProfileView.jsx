import { PencilLine, Smartphone } from 'lucide-react';
import { Avatar, Button, Card, CardHeader, Chip, RangeBar } from '../../../components/ui';
import { formatKcal, formatNumber } from '../../../utils/format';
import { ACTIVITY_LEVELS, BMI_LABELS, OBJECTIVES, bmiCategory, calculateBMI, healthyWeightRange } from '../../../utils/nutrition-math';
import { CONDITIONS, MICRONUTRIENTS, PREFERENCES, optionLabel } from '../../../utils/profile-options';

const GENDERS = { m: 'Masculino', f: 'Femenino', o: 'Otro' };
const kg = (value) => formatNumber(value, { decimals: Number.isInteger(Number(value)) ? 0 : 1 });

function TagGroup({ title, items, tone, empty, options }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="etiqueta text-tinta-3">{title}</p>
      {items?.length ? (
        <ul className="flex flex-wrap gap-1.5">
          {items.map((item) => (
            <li key={item}>
              <Chip tone={tone}>{options ? optionLabel(options, item) : item}</Chip>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-cuerpo-sm text-tinta-3">{empty}</p>
      )}
    </div>
  );
}

/** Perfil en modo lectura: identidad, biometría con rangos, cómo se calcula la meta y salud. */
export function ProfileView({ profile, email, targets, onEdit }) {
  const activity = ACTIVITY_LEVELS.find((level) => level.id === profile.activity_level);
  const objective = OBJECTIVES[targets.objective];
  const bmi = calculateBMI(profile.weight, profile.height);
  const range = healthyWeightRange(profile.height);
  const female = profile.gender !== 'm';
  const diff = Number(profile.target_weight) - Number(profile.weight);

  const steps = [
    {
      title: 'Gasto basal',
      detail: female
        ? `Harris-Benedict (ecuación femenina): 447,6 + 9,25 × ${kg(targets.weight)} kg + 3,10 × ${formatNumber(targets.height)} cm − 4,33 × ${targets.age} años`
        : `Harris-Benedict (ecuación masculina): 88,4 + 13,4 × ${kg(targets.weight)} kg + 4,80 × ${formatNumber(targets.height)} cm − 5,68 × ${targets.age} años`,
      value: formatKcal(targets.bmr),
    },
    {
      title: 'Gasto total',
      detail: `Actividad ${activity?.adjective ?? 'moderada'}: gasto basal × ${formatNumber(targets.multiplier, { decimals: 3 }).replace(/0+$/, '').replace(/,$/, '')}`,
      value: formatKcal(targets.tdee),
    },
    {
      title: 'Meta diaria',
      detail: `${objective.label}: ${targets.adjustment === 0 ? 'sin ajuste' : `${targets.adjustment > 0 ? '+' : '−'}${formatNumber(Math.abs(targets.adjustment))} kcal`}. Nunca por debajo de 1.200 kcal.`,
      value: formatKcal(targets.targetCalories),
    },
    {
      title: 'Macronutrientes',
      detail: 'Proteína 1,8 g y grasas 0,9 g por kilo de peso; los carbohidratos completan la energía de la meta. Agua: 2.000 ml.',
      value: `P ${targets.proteinGoal} · C ${targets.carbsGoal} · G ${targets.fatsGoal} g`,
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <section data-superficie="bosque" aria-labelledby="perfil-nombre" className="relative overflow-hidden rounded-band bg-bosque px-6 py-7 text-sobre-bosque sm:px-8">
        <span aria-hidden="true" className="pointer-events-none absolute -right-28 -top-40 size-[460px] rounded-full bg-[radial-gradient(closest-side,rgb(var(--lima)/0.14),transparent)]" />
        <div className="relative flex flex-wrap items-center gap-5">
          <Avatar name={profile.name} size={72} tone="lima" />
          <div className="min-w-[12rem] flex-1">
            <p className="etiqueta text-sobre-bosque-2">Perfil clínico</p>
            <h1 id="perfil-nombre" className="font-display text-titulo-1 font-medium">
              {profile.name}
            </h1>
            <p className="text-cuerpo text-sobre-bosque-2">
              {[email, profile.age ? `${profile.age} años` : null, GENDERS[profile.gender], activity ? `actividad ${activity.adjective}` : null].filter(Boolean).join(' · ')}
            </p>
          </div>
          <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto sm:flex-col sm:items-end">
            <div className="rounded-widget bg-bosque-2 px-4 py-3">
              <p className="etiqueta text-sobre-bosque-2">Objetivo</p>
              <p className="text-titulo-3 font-semibold text-lima">{objective.label}</p>
              <p className="font-mono text-cifra-sm text-sobre-bosque-2">
                {kg(profile.weight)} → {kg(profile.target_weight)} kg
              </p>
            </div>
            <Button variant="accent" icon={PencilLine} onClick={onEdit}>
              Editar perfil
            </Button>
          </div>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card padding="sm" className="flex flex-col gap-2">
          <p className="etiqueta text-tinta-3">Peso</p>
          <p className="font-mono text-cifra-lg">
            {kg(profile.weight)} <span className="text-cuerpo-sm text-tinta-3">kg</span>
          </p>
          {range && (
            <RangeBar
              label="Peso"
              value={Number(profile.weight)}
              min={Math.floor(range.min - 15)}
              max={Math.ceil(range.max + 15)}
              low={range.min}
              high={range.max}
              format={(n) => `${formatNumber(n, { decimals: 1 })} kg`}
            />
          )}
        </Card>
        <Card padding="sm" className="flex flex-col gap-2">
          <p className="etiqueta text-tinta-3">IMC</p>
          <p className="font-mono text-cifra-lg">
            {Number.isFinite(bmi) ? formatNumber(bmi, { decimals: 1 }) : '—'}{' '}
            <span className="text-cuerpo-sm text-tinta-3">{Number.isFinite(bmi) ? BMI_LABELS[bmiCategory(bmi)] : ''}</span>
          </p>
          <RangeBar label="IMC" value={bmi} min={15} max={35} low={18.5} high={24.9} format={(n) => formatNumber(n, { decimals: 1 })} />
        </Card>
        <Card padding="sm" className="flex flex-col gap-1">
          <p className="etiqueta text-tinta-3">Estatura</p>
          <p className="font-mono text-cifra-lg">
            {formatNumber(profile.height)} <span className="text-cuerpo-sm text-tinta-3">cm</span>
          </p>
          {range && (
            <p className="text-cuerpo-sm text-tinta-2">
              Peso saludable: {formatNumber(range.min, { decimals: 1 })}–{formatNumber(range.max, { decimals: 1 })} kg
            </p>
          )}
        </Card>
        <Card padding="sm" className="flex flex-col gap-1">
          <p className="etiqueta text-tinta-3">Peso objetivo</p>
          <p className="font-mono text-cifra-lg">
            {kg(profile.target_weight)} <span className="text-cuerpo-sm text-tinta-3">kg</span>
          </p>
          <p className="text-cuerpo-sm text-tinta-2">
            {Math.abs(diff) < 0.05 ? 'Igual a tu peso actual' : `${diff > 0 ? '+' : '−'}${formatNumber(Math.abs(diff), { decimals: 1 })} kg respecto a hoy`}
          </p>
        </Card>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <Card className="flex flex-col gap-4" aria-labelledby="como-se-calcula">
          <CardHeader id="como-se-calcula" title="Cómo se calcula tu meta" description="Los mismos números que ves en el panel, el diario y el plan." />
          <ol className="flex flex-col">
            {steps.map((step, index) => (
              <li key={step.title} className="flex gap-4 border-t border-linea py-3.5 first:border-t-0 first:pt-0">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-salvia font-mono text-cifra-sm font-semibold text-marca">{index + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-boton font-semibold">{step.title}</p>
                  <p className="text-cuerpo-sm text-tinta-2">{step.detail}</p>
                </div>
                <p className="shrink-0 text-right font-mono text-cifra font-semibold">{step.value}</p>
              </li>
            ))}
          </ol>
        </Card>

        <Card className="flex flex-col gap-5" aria-labelledby="salud-preferencias">
          <CardHeader id="salud-preferencias" title="Salud y preferencias" />
          <TagGroup title="Condiciones" items={profile.active_conditions} tone="aviso" options={CONDITIONS} empty="Sin condiciones registradas." />
          <TagGroup title="Micronutrientes a priorizar" items={profile.micronutrient_preferences} tone="marca" options={MICRONUTRIENTS} empty="Ninguno elegido." />
          <div className="flex flex-col gap-1">
            <p className="etiqueta text-tinta-3">Preferencia alimentaria</p>
            <p className="text-cuerpo-sm font-medium">{optionLabel(PREFERENCES, profile.food_preference || 'ninguna')}</p>
          </div>
          <div className="flex flex-col gap-4 rounded-widget bg-superficie-2 p-4">
            <p className="flex items-center gap-2 text-cifra-sm text-tinta-3">
              <Smartphone size={14} strokeWidth={1.75} aria-hidden="true" />
              Se guardan en este dispositivo
            </p>
            <TagGroup title="Alergias" items={profile.allergies} tone="peligro" empty="Sin alergias registradas." />
            <TagGroup title="Ingredientes favoritos" items={profile.favorite_ingredients} tone="marca" empty="Sin favoritos." />
            <TagGroup title="Alimentos que evitas" items={profile.avoided_foods} tone="tachado" empty="Ninguno." />
          </div>
        </Card>
      </div>
    </div>
  );
}
