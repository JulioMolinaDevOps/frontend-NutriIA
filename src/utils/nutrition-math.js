// Única fuente de metas nutricionales de NutrAI.
// Gasto basal con Harris-Benedict, factor de actividad y ajuste por objetivo.

export const ACTIVITY_LEVELS = [
  { id: 'sedentario', label: 'Sedentario', adjective: 'sedentaria', description: 'Poco o ningún ejercicio', multiplier: 1.2 },
  { id: 'ligero', label: 'Ligero', adjective: 'ligera', description: '1 a 3 días por semana', multiplier: 1.375 },
  { id: 'moderado', label: 'Moderado', adjective: 'moderada', description: '3 a 5 días por semana', multiplier: 1.55 },
  { id: 'activo', label: 'Activo', adjective: 'activa', description: '6 a 7 días por semana', multiplier: 1.725 },
  { id: 'muy activo', label: 'Muy activo', adjective: 'muy activa', description: 'Entrenamiento diario intenso', multiplier: 1.9 },
];

export const OBJECTIVES = {
  lose: { id: 'lose', label: 'Perder grasa', adjustment: -450, description: 'Déficit de 450 kcal diarias, proteína alta.' },
  maintain: { id: 'maintain', label: 'Mantener', adjustment: 0, description: 'Energía igual a tu gasto total.' },
  gain: { id: 'gain', label: 'Ganar músculo', adjustment: 300, description: 'Superávit de 300 kcal diarias.' },
};

export const WATER_GOAL_ML = 2000;
export const GLASS_ML = 250;
export const MIN_CALORIES = 1200;

const toNumber = (value, fallback) => {
  const number = parseFloat(value);
  return Number.isFinite(number) && number > 0 ? number : fallback;
};

export const activityMultiplier = (level) =>
  ACTIVITY_LEVELS.find((item) => item.id === level)?.multiplier ?? 1.2;

export function objectiveFor(weight, targetWeight) {
  if (targetWeight < weight - 1) return 'lose';
  if (targetWeight > weight + 1) return 'gain';
  return 'maintain';
}

export function calculateNutritionalTargets(profile) {
  const weight = toNumber(profile?.weight, 70);
  const height = toNumber(profile?.height, 170);
  const age = toNumber(profile?.age, 30);
  const gender = profile?.gender || 'm';
  const multiplier = activityMultiplier(profile?.activity_level || 'moderado');
  const targetWeight = toNumber(profile?.target_weight, weight);

  const bmrExact = gender === 'm'
    ? 88.362 + 13.397 * weight + 4.799 * height - 5.677 * age
    : 447.593 + 9.247 * weight + 3.098 * height - 4.33 * age;

  const tdee = Math.round(bmrExact * multiplier);
  const objective = objectiveFor(weight, targetWeight);
  const adjustment = OBJECTIVES[objective].adjustment;
  const targetCalories = Math.max(tdee + adjustment, MIN_CALORIES);

  // Igual que el backend (User.calculateNutrientNeeds): proteína 1,8 g/kg, grasas 0,9 g/kg
  // y los carbohidratos completan la energía de la meta.
  const proteinGoal = Math.round(weight * 1.8);
  const fatsGoal = Math.round(weight * 0.9);
  const carbsGoal = Math.round(Math.max(targetCalories - proteinGoal * 4 - fatsGoal * 9, 0) / 4);

  return {
    bmr: Math.round(bmrExact),
    tdee,
    multiplier,
    objective,
    adjustment,
    targetCalories,
    proteinGoal,
    carbsGoal,
    fatsGoal,
    waterGoalMl: WATER_GOAL_ML,
    weight,
    height,
    age,
    targetWeight,
  };
}

export function calculateBMI(weight, height) {
  const w = parseFloat(weight);
  const h = parseFloat(height) / 100;
  if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) return null;
  return w / (h * h);
}

export function bmiCategory(bmi) {
  if (!Number.isFinite(bmi)) return null;
  if (bmi < 18.5) return 'bajo';
  if (bmi < 25) return 'saludable';
  if (bmi < 30) return 'sobrepeso';
  return 'obesidad';
}

export const BMI_LABELS = {
  bajo: 'bajo peso',
  saludable: 'saludable',
  sobrepeso: 'sobrepeso',
  obesidad: 'obesidad',
};

export function healthyWeightRange(height) {
  const h = parseFloat(height) / 100;
  if (!Number.isFinite(h) || h <= 0) return null;
  return { min: 18.5 * h * h, max: 24.9 * h * h };
}

export const percentOf = (value, goal) => (goal > 0 ? Math.round((Number(value) / goal) * 100) : 0);

export function sumMeals(meals = []) {
  return meals.reduce(
    (acc, meal) => ({
      calories: acc.calories + (Number(meal.calories) || 0),
      proteins: acc.proteins + (Number(meal.proteins) || 0),
      carbs: acc.carbs + (Number(meal.carbs) || 0),
      fats: acc.fats + (Number(meal.fats) || 0),
    }),
    { calories: 0, proteins: 0, carbs: 0, fats: 0 }
  );
}
