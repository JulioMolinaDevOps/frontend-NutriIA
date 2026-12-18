import { useId, useMemo, useRef, useState } from 'react';
import { BookOpenCheck } from 'lucide-react';
import { useNutrition } from '../../context/NutritionContext';
import { useNotificationSystem } from '../../context/NotificationContext';
import { findRecipeByName, useRecipes } from '../../hooks/useRecipes';
import { MOMENTS, MOMENT_ORDER, suggestMomentForHour } from '../../utils/foods';
import { formatDayLabel, formatKcal, isSameDay } from '../../utils/format';
import { percentOf } from '../../utils/nutrition-math';
import { Button, Input, MacroDot, Notice, ProgressBar, SegmentedControl, Sheet } from '../ui';

const EMPTY = { type: 'desayuno', name: '', calories: '', proteins: '', carbs: '', fats: '' };

const MOMENT_OPTIONS = MOMENT_ORDER.map((id) => ({ value: id, label: MOMENTS[id].label }));

const MACRO_FIELDS = [
  { id: 'proteins', label: 'Proteína', macro: 'proteina', max: 500 },
  { id: 'carbs', label: 'Carbohidratos', macro: 'carbohidratos', max: 1000 },
  { id: 'fats', label: 'Grasas', macro: 'grasas', max: 500 },
];

const toNumber = (value) => {
  const number = parseFloat(String(value).replace(',', '.'));
  return Number.isFinite(number) ? number : 0;
};

const oneDecimal = (value) => Math.round(toNumber(value) * 10) / 10;

function validate(form) {
  const errors = {};
  const name = form.name.trim();
  if (name.length < 2) errors.name = 'Escribe al menos 2 caracteres.';
  if (name.length > 100) errors.name = 'Usa como máximo 100 caracteres.';
  if (form.calories === '') errors.calories = 'Indica la energía en kcal.';
  else if (toNumber(form.calories) < 0 || toNumber(form.calories) > 5000) errors.calories = 'Debe estar entre 0 y 5.000 kcal.';
  for (const field of MACRO_FIELDS) {
    const value = toNumber(form[field.id]);
    if (value < 0 || value > field.max) errors[field.id] = `Debe estar entre 0 y ${field.max} g.`;
  }
  return errors;
}

function initialForm(meal, defaultType) {
  if (!meal) return { ...EMPTY, type: defaultType || suggestMomentForHour() };
  return {
    type: meal.type || 'desayuno',
    name: meal.name || '',
    calories: String(meal.calories ?? ''),
    proteins: String(meal.proteins ?? ''),
    carbs: String(meal.carbs ?? ''),
    fats: String(meal.fats ?? ''),
  };
}

/**
 * Formulario de registro y edición de comidas en una hoja lateral.
 * AppShell lo monta con una key nueva en cada apertura, así el estado inicial sale de las props.
 * El backend registra la comida con la fecha y hora actuales.
 */
export function MealFormSheet({ open, onClose, meal = null, defaultType, onSaved }) {
  const { addMeal, updateMeal, dailyTotals, targets } = useNutrition();
  const { triggerToast } = useNotificationSystem();
  const { recipes } = useRecipes({ enabled: open });
  const [form, setForm] = useState(() => initialForm(meal, defaultType));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const nameRef = useRef(null);
  const formId = useId();
  const listId = useId();
  const editing = Boolean(meal?.id);

  const matchedRecipe = useMemo(() => (!editing ? findRecipeByName(recipes, form.name) : null), [recipes, form.name, editing]);

  const preview = useMemo(() => {
    const isToday = !editing || (meal?.created_at && isSameDay(meal.created_at, new Date()));
    if (!isToday) return null;
    const base = dailyTotals.calories - (editing ? Number(meal.calories) || 0 : 0);
    const after = Math.max(0, Math.round(base + toNumber(form.calories)));
    return { after, percent: percentOf(after, targets.targetCalories) };
  }, [dailyTotals.calories, editing, meal, form.calories, targets.targetCalories]);

  const update = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }));

  const applyRecipe = () => {
    if (!matchedRecipe) return;
    setForm((prev) => ({
      ...prev,
      name: matchedRecipe.name,
      calories: String(matchedRecipe.calories ?? ''),
      proteins: String(matchedRecipe.proteins ?? ''),
      carbs: String(matchedRecipe.carbs ?? ''),
      fats: String(matchedRecipe.fats ?? ''),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      if (found.name) nameRef.current?.focus();
      return;
    }

    const payload = {
      type: form.type,
      name: form.name.trim(),
      calories: Math.round(toNumber(form.calories)),
      proteins: oneDecimal(form.proteins),
      carbs: oneDecimal(form.carbs),
      fats: oneDecimal(form.fats),
    };

    setSaving(true);
    try {
      if (editing) {
        await updateMeal(meal.id, payload);
        triggerToast(`Cambios guardados en «${payload.name}».`, 'success');
      } else {
        await addMeal(payload);
        triggerToast(`«${payload.name}» quedó en tu diario.`, 'success');
      }
      onSaved?.(payload);
      onClose();
    } catch (err) {
      const message = err?.response?.data?.error;
      triggerToast(message || 'No pudimos guardar la comida. Revisa tu conexión e inténtalo de nuevo.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={editing ? 'Editar comida' : 'Registrar comida'}
      description={editing && meal?.created_at ? `Registrada el ${formatDayLabel(meal.created_at)}` : `Se guarda en tu diario de hoy, ${formatDayLabel(new Date())}.`}
      initialFocusRef={nameRef}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" form={formId} loading={saving}>
            {editing ? 'Guardar cambios' : 'Guardar comida'}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
        <SegmentedControl
          label="Momento del día"
          options={MOMENT_OPTIONS}
          value={form.type}
          onChange={(type) => setForm((prev) => ({ ...prev, type }))}
        />

        <div className="flex flex-col gap-3">
          <Input
            ref={nameRef}
            id="name"
            label="Alimento o plato"
            required
            maxLength={100}
            autoComplete="off"
            list={listId}
            placeholder="Ej.: arepa con huevos pericos"
            value={form.name}
            onChange={update('name')}
            error={errors.name}
          />
          <datalist id={listId}>
            {recipes.map((recipe) => (
              <option key={recipe.id} value={recipe.name} />
            ))}
          </datalist>
          {matchedRecipe && (
            <Notice tone="info" icon={BookOpenCheck}>
              <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                Coincide con una receta de tu recetario.
                <Button variant="link" onClick={applyRecipe}>
                  Usar sus valores
                </Button>
              </span>
            </Notice>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Input
            id="calories"
            type="number"
            inputMode="decimal"
            min="0"
            max="5000"
            label="Energía"
            required
            unit="kcal"
            placeholder="0"
            value={form.calories}
            onChange={update('calories')}
            error={errors.calories}
          />
          {MACRO_FIELDS.map((field) => (
            <Input
              key={field.id}
              id={field.id}
              type="number"
              inputMode="decimal"
              min="0"
              max={field.max}
              step="0.1"
              label={
                <span className="inline-flex items-center gap-2">
                  <MacroDot macro={field.macro} />
                  {field.label}
                </span>
              }
              unit="g"
              placeholder="0"
              value={form[field.id]}
              onChange={update(field.id)}
              error={errors[field.id]}
            />
          ))}
        </div>

        {preview && (
          <div className="flex flex-col gap-2 rounded-widget border border-linea bg-superficie-2 px-4 py-3">
            <p className="text-cuerpo-sm text-tinta-2">Al guardar, tu día quedará en</p>
            <p className="font-mono text-cifra font-medium">
              {formatKcal(preview.after)} <span className="text-tinta-3">de {formatKcal(targets.targetCalories)} · {preview.percent} %</span>
            </p>
            <ProgressBar value={preview.after} max={targets.targetCalories} size="sm" label="Energía del día tras guardar" />
          </div>
        )}
      </form>
    </Sheet>
  );
}
