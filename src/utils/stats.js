import { getDailyAlerts } from './alerts.js';
import { formatShortDay, isSameDay } from './format.js';
import { sumMeals } from './nutrition-math.js';
import { MICRONUTRIENTS, optionLabel } from './profile-options.js';
import { dateKey } from './water.js';

// Estadísticas a partir de las comidas reales. Los promedios usan solo los días con registros.

/** Rangos aceptables de distribución de macronutrientes (AMDR, Institute of Medicine), en % de la energía. */
export const MACRO_RANGES = {
  proteina: { low: 10, high: 35 },
  carbohidratos: { low: 45, high: 65 },
  grasas: { low: 20, high: 35 },
};

export function dailySeries(meals = [], days = 7, end = new Date()) {
  return Array.from({ length: days }, (_, index) => {
    const date = new Date(end.getFullYear(), end.getMonth(), end.getDate() - (days - 1 - index));
    const items = meals.filter((meal) => meal.created_at && isSameDay(meal.created_at, date));
    return { date, key: dateKey(date), label: formatShortDay(date), count: items.length, ...sumMeals(items) };
  });
}

export function periodSummary(series = [], targets = {}) {
  const logged = series.filter((day) => day.count > 0);
  const average = (field) => (logged.length ? Math.round(logged.reduce((acc, day) => acc + day[field], 0) / logged.length) : 0);
  const goal = Number(targets.targetCalories) || 0;
  const overDays = goal ? logged.filter((day) => day.calories > goal).length : 0;
  return {
    days: series.length,
    loggedDays: logged.length,
    avgCalories: average('calories'),
    avgProteins: average('proteins'),
    avgCarbs: average('carbs'),
    avgFats: average('fats'),
    overDays,
    withinDays: logged.length - overDays,
  };
}

/** % de la energía que aporta cada macro (4, 4 y 9 kcal por gramo). Suma 100 por el método del mayor resto. */
export function macroEnergyShare({ proteins = 0, carbs = 0, fats = 0 } = {}) {
  const energy = { proteina: proteins * 4, carbohidratos: carbs * 4, grasas: fats * 9 };
  const total = energy.proteina + energy.carbohidratos + energy.grasas;
  if (total <= 0) return { proteina: 0, carbohidratos: 0, grasas: 0 };
  const exact = Object.entries(energy).map(([key, value]) => ({ key, value: (value / total) * 100 }));
  const result = Object.fromEntries(exact.map(({ key, value }) => [key, Math.floor(value)]));
  let missing = 100 - Object.values(result).reduce((acc, value) => acc + value, 0);
  for (const { key } of [...exact].sort((a, b) => (b.value % 1) - (a.value % 1))) {
    if (missing <= 0) break;
    result[key] += 1;
    missing -= 1;
  }
  return result;
}

/** Días del periodo con sello de exceso (energía, grasas o carbohidratos por encima de la meta). */
export function sealCounts(series = [], targets = {}) {
  const counts = { calorias: 0, grasas: 0, carbohidratos: 0 };
  for (const day of series) {
    if (!day.count) continue;
    for (const alert of getDailyAlerts(day, targets, Infinity)) {
      if (alert.kind === 'sello' && alert.id in counts) counts[alert.id] += 1;
    }
  }
  return counts;
}

// Alimentos que son fuente reconocida de cada micronutriente (sin tildes, en minúscula).
const SOURCES = {
  'vitamina a': ['zanahoria', 'ahuyama', 'calabaza', 'espinaca', 'mango', 'papaya', 'batata', 'camote', 'higado', 'brocoli', 'pimenton'],
  'vitamina d': ['salmon', 'atun', 'sardina', 'caballa', 'trucha', 'huevo', 'champinon', 'hongo'],
  'vitamina b12': ['carne', 'res', 'pollo', 'pescado', 'salmon', 'atun', 'sardina', 'huevo', 'leche', 'queso', 'yogur', 'higado', 'mariscos'],
  hierro: ['lenteja', 'frijol', 'garbanzo', 'espinaca', 'res', 'higado', 'morcilla', 'quinoa', 'tofu', 'arveja'],
  yodo: ['sal yodada', 'pescado', 'mariscos', 'atun', 'camaron', 'alga', 'yogur', 'leche'],
  zinc: ['carne', 'res', 'pollo', 'mariscos', 'camaron', 'ostra', 'garbanzo', 'lenteja', 'frijol', 'nuez', 'nueces', 'almendra', 'semilla', 'mani', 'avena', 'queso'],
};

const normalize = (text = '') => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

function mentions(name, keyword) {
  const text = normalize(name);
  if (keyword.includes(' ')) return text.includes(keyword);
  const words = text.split(/[^a-z0-9ñ]+/);
  // Palabras cortas ("res") deben coincidir completas; las largas admiten plural ("lentejas").
  return words.some((word) => (keyword.length <= 3 ? word === keyword : word.startsWith(keyword)));
}

/**
 * Estimación: cuántas comidas incluyen una fuente conocida de cada micronutriente.
 * Se basa en el nombre del alimento; no mide cantidades.
 */
export function micronutrientSources(meals = [], keys = Object.keys(SOURCES)) {
  return keys
    .filter((key) => SOURCES[key])
    .map((key) => {
      const foods = meals.filter((meal) => SOURCES[key].some((keyword) => mentions(meal.name ?? '', keyword))).map((meal) => meal.name);
      return { key, label: optionLabel(MICRONUTRIENTS, key), count: foods.length, foods };
    });
}
