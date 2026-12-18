import { formatGrams, formatKcal, formatMl } from './format.js';

// Sellos y avisos del día, calculados con los totales reales frente a las metas.
// kind: 'sello' (exceso real, octágono), 'aviso' (cerca del límite) o 'info'.

const SEALS = [
  { id: 'calorias', key: 'calories', goal: 'targetCalories', top: 'EXCESO DE', bottom: 'CALORÍAS', label: 'energía', format: formatKcal, nearAt: 0.95 },
  { id: 'grasas', key: 'fats', goal: 'fatsGoal', top: 'ALTO EN', bottom: 'GRASAS', label: 'grasas', format: formatGrams, nearAt: 0.9 },
  { id: 'carbohidratos', key: 'carbs', goal: 'carbsGoal', top: 'ALTO EN', bottom: 'CARBOHIDRATOS', label: 'carbohidratos', format: formatGrams, nearAt: 0.9 },
];

export function getDailyAlerts(totals = {}, targets = {}, waterMl = 0) {
  const alerts = [];

  for (const seal of SEALS) {
    const value = Number(totals[seal.key]) || 0;
    const goal = Number(targets[seal.goal]) || 0;
    if (!goal) continue;

    if (value > goal) {
      alerts.push({
        id: seal.id,
        kind: 'sello',
        top: seal.top,
        bottom: seal.bottom,
        title: `${seal.format(value)} de ${seal.format(goal)}`,
        detail: `Superaste tu meta de ${seal.label} en ${seal.format(value - goal)}.`,
      });
    } else if (value >= goal * seal.nearAt) {
      alerts.push({
        id: seal.id,
        kind: 'aviso',
        title: `Cerca del límite de ${seal.label}`,
        detail: `Llevas ${seal.format(value)} de ${seal.format(goal)}.`,
      });
    }
  }

  const waterGoal = Number(targets.waterGoalMl) || 0;
  if (waterGoal && waterMl < waterGoal) {
    const glasses = Math.ceil((waterGoal - waterMl) / 250);
    alerts.push({
      id: 'agua',
      kind: 'info',
      title: `Te faltan ${formatMl(waterGoal - waterMl)} de agua`,
      detail: glasses === 1 ? 'Un vaso de 250 ml más y llegas a tu meta.' : `Unos ${glasses} vasos de 250 ml para llegar a tu meta.`,
    });
  }

  return alerts;
}

export const countAttentionAlerts = (alerts = []) => alerts.filter((alert) => alert.kind !== 'info').length;
