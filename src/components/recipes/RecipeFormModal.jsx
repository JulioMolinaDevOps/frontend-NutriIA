import { useId, useState } from 'react';
import { BookmarkPlus, CircleAlert } from 'lucide-react';
import { useNotificationSystem } from '../../context/NotificationContext';
import { addRecipeToCache } from '../../hooks/useRecipes';
import { recipeService } from '../../services/api';
import { Button, Input, Modal, Notice, Textarea } from '../ui';

const FIELDS = [
  { id: 'calories', label: 'Energía', unit: 'kcal', max: 5000, required: true },
  { id: 'proteins', label: 'Proteína', unit: 'g', max: 500 },
  { id: 'carbs', label: 'Carbohidratos', unit: 'g', max: 1000 },
  { id: 'fats', label: 'Grasas', unit: 'g', max: 500 },
];

const toNumber = (value) => {
  const number = parseFloat(String(value).replace(',', '.'));
  return Number.isFinite(number) ? number : 0;
};

const lines = (text = '') =>
  String(text)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

const valueOrEmpty = (value) => (value === null || value === undefined ? '' : String(value));

function fromInitial(initial = {}) {
  return {
    name: initial.name ?? '',
    calories: valueOrEmpty(initial.calories),
    proteins: valueOrEmpty(initial.proteins),
    carbs: valueOrEmpty(initial.carbs),
    fats: valueOrEmpty(initial.fats),
    ingredients: Array.isArray(initial.ingredients) ? initial.ingredients.join('\n') : initial.ingredients ?? '',
    instructions: Array.isArray(initial.instructions) ? initial.instructions.join('\n') : initial.instructions ?? '',
  };
}

function validate(form) {
  const errors = {};
  const name = form.name.trim();
  if (name.length < 2) errors.name = 'Escribe al menos 2 caracteres.';
  else if (name.length > 100) errors.name = 'Usa como máximo 100 caracteres.';
  for (const field of FIELDS) {
    const raw = form[field.id];
    if (field.required && raw === '') errors[field.id] = 'Indica la energía por porción.';
    else if (raw !== '' && (toNumber(raw) < 0 || toNumber(raw) > field.max)) errors[field.id] = `Debe estar entre 0 y ${field.max.toLocaleString('es-CO')}.`;
  }
  if (lines(form.ingredients).some((line) => line.length > 200)) errors.ingredients = 'Cada ingrediente admite hasta 200 caracteres.';
  if (lines(form.instructions).some((line) => line.length > 1000)) errors.instructions = 'Cada paso admite hasta 1.000 caracteres.';
  return errors;
}

/**
 * Formulario para crear o guardar una receta (desde el asistente o el recetario).
 * Quien lo usa lo monta con una key nueva por apertura para que arranque con `initial`.
 */
export function RecipeFormModal({ open, initial, title, description, aiSuggested = false, onClose, onSaved }) {
  const { triggerToast } = useNotificationSystem();
  const [form, setForm] = useState(() => fromInitial(initial));
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [saving, setSaving] = useState(false);
  const formId = useId();

  const update = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const submit = async (event) => {
    event.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    setSubmitError('');
    try {
      const payload = {
        name: form.name.trim(),
        calories: toNumber(form.calories),
        proteins: toNumber(form.proteins),
        carbs: toNumber(form.carbs),
        fats: toNumber(form.fats),
        ingredients: lines(form.ingredients),
        instructions: lines(form.instructions),
        isAiSuggested: aiSuggested,
      };
      const res = await recipeService.createRecipe(payload);
      const created = res.data ?? payload;
      addRecipeToCache(created);
      triggerToast(`«${payload.name}» quedó en tu recetario.`, 'success');
      onSaved?.(created);
    } catch (err) {
      setSubmitError(err.response?.data?.error || 'No pudimos guardar la receta. Inténtalo de nuevo.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={title}
      description={description}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" form={formId} icon={BookmarkPlus} loading={saving}>
            Guardar receta
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={submit} noValidate className="flex flex-col gap-5">
        {submitError && (
          <Notice tone="peligro" icon={CircleAlert}>
            {submitError}
          </Notice>
        )}
        <Input id={`${formId}-name`} label="Nombre" required maxLength={100} value={form.name} onChange={update('name')} error={errors.name} />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {FIELDS.map((field) => (
            <Input
              key={field.id}
              id={`${formId}-${field.id}`}
              label={field.label}
              unit={field.unit}
              type="number"
              inputMode="decimal"
              min="0"
              max={field.max}
              step="0.1"
              required={field.required}
              value={form[field.id]}
              onChange={update(field.id)}
              error={errors[field.id]}
            />
          ))}
        </div>
        <Textarea
          id={`${formId}-ingredients`}
          label="Ingredientes"
          hint="Uno por línea, con su cantidad."
          rows={5}
          value={form.ingredients}
          onChange={update('ingredients')}
          error={errors.ingredients}
        />
        <Textarea
          id={`${formId}-instructions`}
          label="Preparación"
          hint="Un paso por línea, en orden."
          rows={5}
          value={form.instructions}
          onChange={update('instructions')}
          error={errors.instructions}
        />
      </form>
    </Modal>
  );
}
