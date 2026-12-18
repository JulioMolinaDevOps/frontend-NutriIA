import { MOMENT_ORDER, getMoment, suggestMomentForHour } from './foods.js';

export const PLAN_DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const WEEKDAYS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

export const planDayFor = (date = new Date()) => WEEKDAYS[date.getDay()];

/** Fecha de la semana actual (lunes a domingo) que corresponde a un día del plan. */
export function dateForPlanDay(day, reference = new Date()) {
  const index = PLAN_DAYS.indexOf(day);
  const mondayOffset = (reference.getDay() + 6) % 7;
  const monday = new Date(reference.getFullYear(), reference.getMonth(), reference.getDate() - mondayOffset);
  return new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + Math.max(index, 0));
}

export function normalizePlanMeal(meal = {}) {
  return {
    name: meal.name ?? '',
    calories: Number(meal.cal ?? meal.calories) || 0,
    proteins: Number(meal.prot ?? meal.proteins) || 0,
    carbs: Number(meal.carbs) || 0,
    fats: Number(meal.fats) || 0,
  };
}

const sameName = (a = '', b = '') => a.trim().toLowerCase() === b.trim().toLowerCase();

export function isPlanMealLogged(planMeal, moment, meals = []) {
  return meals.some((meal) => getMoment(meal.type).id === moment && sameName(meal.name, planMeal.name));
}

/** Comidas planificadas de un día, en orden cronológico, con su estado de registro. */
export function planMealsForDay(planData, day, meals = []) {
  const dayPlan = planData?.weeklyPlan?.[day];
  if (!dayPlan) return [];
  return MOMENT_ORDER.filter((moment) => dayPlan[moment]).map((moment) => {
    const meal = normalizePlanMeal(dayPlan[moment]);
    return { moment, ...meal, logged: isPlanMealLogged(meal, moment, meals) };
  });
}

export function planCompliance(planData, day, meals = []) {
  const items = planMealsForDay(planData, day, meals);
  const done = items.filter((item) => item.logged).length;
  return { done, total: items.length, percent: items.length ? Math.round((done / items.length) * 100) : 0, items };
}

/**
 * Siguiente comida del plan de hoy para un momento que el usuario aún no registra,
 * desde el momento actual en adelante. Devuelve null si ya no queda ninguna por delante.
 */
export function nextPlanSuggestion(planData, todayMeals = [], date = new Date()) {
  const items = planMealsForDay(planData, planDayFor(date), todayMeals);
  if (items.length === 0) return null;
  const covered = new Set(todayMeals.map((meal) => getMoment(meal.type).id));
  const startIndex = MOMENT_ORDER.indexOf(suggestMomentForHour(date.getHours()));
  return items.find((item) => !item.logged && !covered.has(item.moment) && MOMENT_ORDER.indexOf(item.moment) >= startIndex) ?? null;
}
