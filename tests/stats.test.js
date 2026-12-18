import { describe, expect, test } from 'vitest';
import { dailySeries, macroEnergyShare, micronutrientSources, periodSummary, sealCounts } from '../src/utils/stats.js';

const at = (day, hour = 12) => new Date(2026, 9, day, hour).toISOString();
const meals = [
  { type: 'almuerzo', name: 'Lentejas con arroz', calories: 900, proteins: 40, carbs: 120, fats: 20, created_at: at(7) },
  { type: 'cena', name: 'Salmón al horno', calories: 1000, proteins: 50, carbs: 20, fats: 60, created_at: at(7, 20) },
  { type: 'desayuno', name: 'Huevos pericos', calories: 400, proteins: 20, carbs: 10, fats: 30, created_at: at(9, 8) },
];
const targets = { targetCalories: 1745, proteinGoal: 115, carbsGoal: 192, fatsGoal: 51, waterGoalMl: 2000 };
const end = new Date(2026, 9, 9, 18);

describe('estadísticas del periodo', () => {
  test('arma la serie diaria con días vacíos incluidos', () => {
    const series = dailySeries(meals, 3, end);
    expect(series.map((day) => day.key)).toEqual(['2026-10-07', '2026-10-08', '2026-10-09']);
    expect(series[0]).toMatchObject({ calories: 1900, proteins: 90, count: 2 });
    expect(series[1]).toMatchObject({ calories: 0, count: 0 });
  });

  test('promedia solo los días con registros y cuenta los excesos', () => {
    const summary = periodSummary(dailySeries(meals, 3, end), targets);
    expect(summary).toMatchObject({ days: 3, loggedDays: 2, avgCalories: 1150, avgProteins: 55, overDays: 1 });
  });

  test('reparte la energía de los macros con 4, 4 y 9 kcal por gramo y suma 100', () => {
    expect(macroEnergyShare({ proteins: 100, carbs: 200, fats: 50 })).toEqual({ proteina: 24, carbohidratos: 49, grasas: 27 });
    expect(macroEnergyShare({ proteins: 0, carbs: 0, fats: 0 })).toEqual({ proteina: 0, carbohidratos: 0, grasas: 0 });
  });

  test('cuenta los días con sello', () => {
    expect(sealCounts(dailySeries(meals, 3, end), targets)).toEqual({ calorias: 1, grasas: 1, carbohidratos: 0 });
  });

  test('estima fuentes de micronutrientes por el nombre de la comida', () => {
    const result = micronutrientSources(meals, ['hierro', 'vitamina d']);
    expect(result).toEqual([
      { key: 'hierro', label: 'Hierro', count: 1, foods: ['Lentejas con arroz'] },
      { key: 'vitamina d', label: 'Vitamina D', count: 2, foods: ['Salmón al horno', 'Huevos pericos'] },
    ]);
  });
});
