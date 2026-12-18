import { useState } from 'react';
import { Check, CircleAlert } from 'lucide-react';
import { Badge, Button, Card, CardHeader, Chip, Input, Notice, Select } from '../../../components/ui';
import { formatKcal } from '../../../utils/format';
import { ACTIVITY_LEVELS, OBJECTIVES, calculateNutritionalTargets, objectiveFor } from '../../../utils/nutrition-math';
import { CONDITIONS, MICRONUTRIENTS, PREFERENCES } from '../../../utils/profile-options';
import { TagEditor } from './TagEditor';

const NUMBER_FIELDS = {
  age: { label: 'Edad', min: 1, max: 120, unit: 'años' },
  height: { label: 'Estatura', min: 50, max: 250, unit: 'cm' },
  weight: { label: 'Peso actual', min: 20, max: 300, unit: 'kg' },
  target_weight: { label: 'Peso objetivo', min: 20, max: 300, unit: 'kg' },
};

const toNumber = (value) => parseFloat(String(value).replace(',', '.'));
const knownConditions = new Set(CONDITIONS.map((item) => item.key));

function validate(form) {
  const errors = {};
  const name = form.name.trim();
  if (name.length < 2 || name.length > 50) errors.name = 'Escribe entre 2 y 50 caracteres.';
  for (const [key, field] of Object.entries(NUMBER_FIELDS)) {
    const value = toNumber(form[key]);
    if (!Number.isFinite(value)) errors[key] = `Indica tu ${field.label.toLowerCase()}.`;
    else if (value < field.min || value > field.max) errors[key] = `Debe estar entre ${field.min} y ${field.max} ${field.unit}.`;
  }
  return errors;
}

/** Edición del perfil clínico. Se monta al entrar en edición, con el perfil como estado inicial. */
export function ProfileEditForm({ profile, onCancel, onSave }) {
  const [form, setForm] = useState(() => ({
    name: profile.name ?? '',
    age: String(profile.age ?? ''),
    gender: profile.gender ?? 'f',
    height: String(profile.height ?? ''),
    weight: String(profile.weight ?? ''),
    target_weight: String(profile.target_weight ?? ''),
    activity_level: profile.activity_level ?? 'moderado',
    food_preference: profile.food_preference ?? 'ninguna',
  }));
  const [conditions, setConditions] = useState(profile.active_conditions ?? []);
  const [micronutrients, setMicronutrients] = useState(profile.micronutrient_preferences ?? []);
  const [allergies, setAllergies] = useState(profile.allergies ?? []);
  const [favorites, setFavorites] = useState(profile.favorite_ingredients ?? []);
  const [avoided, setAvoided] = useState(profile.avoided_foods ?? []);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [saving, setSaving] = useState(false);

  const update = (event) => {
    const { id, value } = event.target;
    setForm((prev) => ({ ...prev, [id]: value }));
    if (errors[id]) setErrors((prev) => ({ ...prev, [id]: undefined }));
  };
  const toggle = (setter, key) => setter((prev) => (prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]));

  const preview = calculateNutritionalTargets({ ...form, weight: toNumber(form.weight), height: toNumber(form.height), age: toNumber(form.age), target_weight: toNumber(form.target_weight) });
  const objective = OBJECTIVES[objectiveFor(toNumber(form.weight), toNumber(form.target_weight))] ?? OBJECTIVES.maintain;
  const customConditions = conditions.filter((item) => !knownConditions.has(item));

  const submit = async (event) => {
    event.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setSubmitError('Revisa los campos marcados.');
      return;
    }
    setSaving(true);
    setSubmitError('');
    try {
      await onSave({
        name: form.name.trim(),
        age: Math.round(toNumber(form.age)),
        gender: form.gender,
        height: toNumber(form.height),
        weight: toNumber(form.weight),
        target_weight: toNumber(form.target_weight),
        activity_level: form.activity_level,
        food_preference: form.food_preference,
        active_conditions: conditions,
        micronutrient_preferences: micronutrients,
        allergies,
        favorite_ingredients: favorites,
        avoided_foods: avoided,
      });
    } catch (err) {
      setSubmitError(err.response?.data?.error || 'No pudimos guardar los cambios. Inténtalo de nuevo.');
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="etiqueta text-tinta-3">Perfil clínico</p>
          <h1 className="font-display text-titulo-1 font-medium">Editar perfil</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={onCancel}>
            Cancelar
          </Button>
          <Button type="submit" icon={Check} loading={saving}>
            Guardar cambios
          </Button>
        </div>
      </div>

      {submitError && (
        <Notice tone="peligro" icon={CircleAlert} role="alert">
          {submitError}
        </Notice>
      )}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div className="flex flex-col gap-5">
          <Card className="flex flex-col gap-5">
            <CardHeader title="Datos personales" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input id="name" label="Nombre" required maxLength={50} value={form.name} onChange={update} error={errors.name} />
              <Select id="gender" label="Sexo biológico" hint="Define la ecuación del gasto basal." value={form.gender} onChange={update}>
                <option value="f">Femenino</option>
                <option value="m">Masculino</option>
                <option value="o">Otro o prefiero no decirlo</option>
              </Select>
            </div>
          </Card>

          <Card className="flex flex-col gap-5">
            <CardHeader title="Medidas y objetivo" />
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {Object.entries(NUMBER_FIELDS).map(([key, field]) => (
                <Input
                  key={key}
                  id={key}
                  label={field.label}
                  unit={field.unit}
                  type="number"
                  inputMode="decimal"
                  step={key === 'age' ? '1' : '0.1'}
                  min={field.min}
                  max={field.max}
                  required
                  value={form[key]}
                  onChange={update}
                  error={errors[key]}
                />
              ))}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Select
                id="activity_level"
                label="Nivel de actividad"
                hint={ACTIVITY_LEVELS.find((level) => level.id === form.activity_level)?.description}
                value={form.activity_level}
                onChange={update}
              >
                {ACTIVITY_LEVELS.map((level) => (
                  <option key={level.id} value={level.id}>
                    {level.label}
                  </option>
                ))}
              </Select>
              <Select id="food_preference" label="Preferencia alimentaria" value={form.food_preference} onChange={update}>
                {PREFERENCES.map((pref) => (
                  <option key={pref.key} value={pref.key}>
                    {pref.label}
                  </option>
                ))}
              </Select>
            </div>
          </Card>

          <Card className="flex flex-col gap-5">
            <CardHeader title="Salud" description="La IA y el plan los tienen en cuenta." />
            <fieldset className="flex flex-col gap-2.5">
              <legend className="mb-2 text-boton font-semibold">Condiciones, intolerancias y trastornos</legend>
              <div className="flex flex-wrap gap-2">
                {CONDITIONS.map((item) => (
                  <Chip key={item.key} selected={conditions.includes(item.key)} onClick={() => toggle(setConditions, item.key)}>
                    {item.label}
                  </Chip>
                ))}
              </div>
            </fieldset>
            <TagEditor
              id="otras-condiciones"
              label="Otras condiciones"
              tags={customConditions}
              tone="aviso"
              placeholder="Escribe y presiona Enter"
              onChange={(next) => setConditions([...conditions.filter((item) => knownConditions.has(item)), ...next])}
            />
            <fieldset className="flex flex-col gap-2.5">
              <legend className="mb-2 text-boton font-semibold">Micronutrientes a priorizar</legend>
              <div className="flex flex-wrap gap-2">
                {MICRONUTRIENTS.map((item) => (
                  <Chip key={item.key} selected={micronutrients.includes(item.key)} onClick={() => toggle(setMicronutrients, item.key)}>
                    {item.label}
                  </Chip>
                ))}
              </div>
            </fieldset>
          </Card>

          <Card className="flex flex-col gap-5">
            <CardHeader title="Preferencias de este dispositivo" description="Alergias, favoritos y alimentos que evitas se guardan solo aquí." />
            <TagEditor id="alergias" label="Alergias" tags={allergies} onChange={setAllergies} tone="peligro" placeholder="Ej.: maní" suggestions={['Maní', 'Mariscos', 'Lácteos', 'Huevo', 'Gluten', 'Soya']} />
            <TagEditor id="favoritos" label="Ingredientes favoritos" tags={favorites} onChange={setFavorites} tone="marca" placeholder="Ej.: aguacate" />
            <TagEditor id="evitados" label="Alimentos que evitas" tags={avoided} onChange={setAvoided} tone="tachado" placeholder="Ej.: frituras" />
          </Card>
        </div>

        <div className="xl:sticky xl:top-4 xl:self-start">
          <Card tone="bosque" data-superficie="bosque" className="flex flex-col gap-4" aria-live="polite">
            <p className="etiqueta text-sobre-bosque-2">Con estos datos</p>
            <p className="font-mono text-cifra-xl text-lima">{formatKcal(preview.targetCalories)}</p>
            <Badge tone="on-dark" className="self-start">
              {objective.label}
            </Badge>
            <dl className="grid grid-cols-3 gap-3 border-t border-bosque-3 pt-4 font-mono">
              {[
                ['Proteína', preview.proteinGoal],
                ['Carbos', preview.carbsGoal],
                ['Grasas', preview.fatsGoal],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-cifra-sm text-sobre-bosque-2">{label}</dt>
                  <dd className="text-cifra">{Number.isFinite(value) ? `${value} g` : '—'}</dd>
                </div>
              ))}
            </dl>
            <p className="text-cuerpo-sm text-sobre-bosque-2">{objective.description}</p>
          </Card>
        </div>
      </div>
    </form>
  );
}
