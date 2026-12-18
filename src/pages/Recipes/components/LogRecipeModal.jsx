import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useNutrition } from '../../../context/NutritionContext';
import { useNotificationSystem } from '../../../context/NotificationContext';
import { Button, Modal, ProgressBar, SegmentedControl } from '../../../components/ui';
import { MOMENTS, MOMENT_ORDER, suggestMomentForHour } from '../../../utils/foods';
import { formatKcal, formatNumber } from '../../../utils/format';

const MOMENT_OPTIONS = MOMENT_ORDER.map((id) => ({ value: id, label: MOMENTS[id].label }));

/** Registrar una receta en el diario de hoy, eligiendo el momento del día. */
export function LogRecipeModal({ recipe, onClose }) {
  const { addMeal, dailyTotals, targets } = useNutrition();
  const { triggerToast } = useNotificationSystem();
  const [moment, setMoment] = useState(() => suggestMomentForHour());
  const [saving, setSaving] = useState(false);
  const after = dailyTotals.calories + (Number(recipe.calories) || 0);

  const register = async () => {
    setSaving(true);
    try {
      await addMeal({ type: moment, name: recipe.name, calories: recipe.calories, proteins: recipe.proteins, carbs: recipe.carbs, fats: recipe.fats });
      triggerToast(`«${recipe.name}» quedó en tu diario como ${MOMENTS[moment].label.toLowerCase()}.`, 'success');
      onClose();
    } catch {
      triggerToast('No pudimos registrar la receta. Inténtalo de nuevo.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      size="sm"
      title="Registrar en el diario"
      description={`${recipe.name} · ${formatKcal(recipe.calories)}`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button icon={Plus} loading={saving} onClick={register}>
            Registrar
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <SegmentedControl label="Momento del día" options={MOMENT_OPTIONS} value={moment} onChange={setMoment} block />
        <div className="flex flex-col gap-2 rounded-widget bg-superficie-2 p-4">
          <div className="flex items-baseline justify-between text-cuerpo-sm">
            <span className="text-tinta-2">Tu día quedará en</span>
            <span className="font-mono text-cifra font-semibold">
              {formatNumber(after)} / {formatKcal(targets.targetCalories)}
            </span>
          </div>
          <ProgressBar value={after} max={targets.targetCalories} label={`Tu día quedará en ${formatNumber(after)} de ${formatKcal(targets.targetCalories)}`} />
        </div>
      </div>
    </Modal>
  );
}
