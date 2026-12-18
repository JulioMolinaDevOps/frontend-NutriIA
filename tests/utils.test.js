import { describe, test, expect, beforeEach } from 'vitest';
import { formatNumber, formatKcal, formatGrams, formatMl, formatTime, formatDayLabel, formatShortDay, stripMarkdown } from '../src/utils/format.js';
import { calculateNutritionalTargets, calculateBMI, bmiCategory, healthyWeightRange } from '../src/utils/nutrition-math.js';
import { getDailyAlerts } from '../src/utils/alerts.js';
import { getFoodIconName, getMoment, MOMENT_ORDER } from '../src/utils/foods.js';
import { recordWaterForDate, getWaterForDate, getWaterHistory, dateKey, parseDateKey } from '../src/utils/water.js';
import { planCompliance, nextPlanSuggestion, dateForPlanDay, planDayFor } from '../src/utils/plan.js';

describe('plan semanal', () => {
  const planData = {
    weeklyPlan: {
      Viernes: {
        desayuno: { name: 'Arepa con huevos pericos', cal: 420, prot: 18, carbs: 46, fats: 17 },
        almuerzo: { name: 'Pechuga a la plancha', calories: 610, proteins: 46, carbs: 62, fats: 16 },
        cena: { name: 'Pescado blanco con quinoa', cal: 430, prot: 36, carbs: 38, fats: 7 },
      },
    },
  };
  const meals = [{ type: 'desayuno', name: 'arepa con huevos pericos ' }];

  test('cumplimiento por nombre y momento', () => {
    const result = planCompliance(planData, 'Viernes', meals);
    expect(result).toMatchObject({ done: 1, total: 3, percent: 33 });
    expect(result.items[1]).toMatchObject({ moment: 'almuerzo', calories: 610, logged: false });
  });

  test('sugiere la siguiente comida pendiente según la hora', () => {
    const viernesNoche = new Date(2026, 9, 9, 19, 0);
    expect(planDayFor(viernesNoche)).toBe('Viernes');
    expect(nextPlanSuggestion(planData, meals, viernesNoche)).toMatchObject({ moment: 'cena', name: 'Pescado blanco con quinoa' });
  });

  test('no sugiere un momento ya registrado aunque la comida no sea la del plan', () => {
    const viernesMediodia = new Date(2026, 9, 9, 12, 30);
    const conAlmuerzoPropio = [...meals, { type: 'almuerzo', name: 'Bandeja paisa' }];
    expect(nextPlanSuggestion(planData, conAlmuerzoPropio, viernesMediodia)).toMatchObject({ moment: 'cena' });
  });

  test('no propone momentos que ya pasaron', () => {
    const viernesNoche = new Date(2026, 9, 9, 21, 0);
    const conCena = [{ type: 'cena', name: 'Sopa de verduras' }];
    expect(nextPlanSuggestion(planData, conCena, viernesNoche)).toBeNull();
  });

  test('ubica el día del plan en la semana actual', () => {
    const lunes = dateForPlanDay('Lunes', new Date(2026, 9, 9));
    expect(lunes.getDate()).toBe(5);
    expect(dateForPlanDay('Domingo', new Date(2026, 9, 9)).getDate()).toBe(11);
  });
});

describe('format (es-CO)', () => {
  test('usa punto de miles y coma decimal', () => {
    expect(formatNumber(1296)).toBe('1.296');
    expect(formatNumber(72.5, { decimals: 1 })).toBe('72,5');
    expect(formatNumber(0)).toBe('0');
    expect(formatNumber(null)).toBe('0');
  });

  test('añade la unidad correcta', () => {
    expect(formatKcal(1745)).toBe('1.745 kcal');
    expect(formatGrams(52)).toBe('52 g');
    expect(formatMl(1250)).toBe('1.250 ml');
  });

  test('formatea horas y días', () => {
    const date = new Date(2026, 9, 9, 7, 40);
    expect(formatTime(date)).toBe('07:40');
    expect(formatDayLabel(date)).toBe('viernes 9 de octubre');
    expect(formatShortDay(date)).toBe('vie');
  });
});

describe('metas nutricionales', () => {
  const laura = { weight: 64, height: 165, age: 31, gender: 'f', activity_level: 'moderado', target_weight: 60 };

  test('Harris-Benedict, actividad moderada y pérdida de grasa', () => {
    const t = calculateNutritionalTargets(laura);
    expect(t.bmr).toBe(1416);
    expect(t.tdee).toBe(2195);
    expect(t.adjustment).toBe(-450);
    expect(t.targetCalories).toBe(1745);
    expect(t.proteinGoal).toBe(115);
    expect(t.carbsGoal).toBe(191);
    expect(t.fatsGoal).toBe(58);
    expect(t.waterGoalMl).toBe(2000);
    expect(t.objective).toBe('lose');
  });

  test('los macros completan la energía de la meta, igual que el backend', () => {
    for (const profile of [laura, { ...laura, target_weight: 70 }, { weight: 92, height: 181, age: 45, gender: 'm', activity_level: 'activo', target_weight: 85 }]) {
      const t = calculateNutritionalTargets(profile);
      const energy = t.proteinGoal * 4 + t.carbsGoal * 4 + t.fatsGoal * 9;
      expect(Math.abs(energy - t.targetCalories)).toBeLessThanOrEqual(6);
    }
  });

  test('superávit al ganar y mínimo de 1.200 kcal', () => {
    expect(calculateNutritionalTargets({ ...laura, target_weight: 70 }).adjustment).toBe(300);
    expect(calculateNutritionalTargets({ ...laura, target_weight: 64 }).objective).toBe('maintain');
    const tiny = calculateNutritionalTargets({ weight: 35, height: 140, age: 80, gender: 'f', activity_level: 'sedentario', target_weight: 30 });
    expect(tiny.targetCalories).toBe(1200);
  });

  test('perfil vacío devuelve metas por defecto sin romper', () => {
    const t = calculateNutritionalTargets(null);
    expect(t.targetCalories).toBeGreaterThan(0);
    expect(t.waterGoalMl).toBe(2000);
  });

  test('IMC, categoría y rango saludable', () => {
    expect(calculateBMI(64, 165)).toBeCloseTo(23.5, 1);
    expect(calculateBMI(64, 0)).toBeNull();
    expect(bmiCategory(17)).toBe('bajo');
    expect(bmiCategory(23.5)).toBe('saludable');
    expect(bmiCategory(27)).toBe('sobrepeso');
    expect(bmiCategory(31)).toBe('obesidad');
    const range = healthyWeightRange(165);
    expect(range.min).toBeCloseTo(50.4, 1);
    expect(range.max).toBeCloseTo(67.8, 1);
  });
});

describe('avisos del día', () => {
  const targets = { targetCalories: 1745, proteinGoal: 115, carbsGoal: 192, fatsGoal: 51, waterGoalMl: 2000 };

  test('sello cuando las grasas superan la meta', () => {
    const alerts = getDailyAlerts({ calories: 1296, proteins: 75, carbs: 122, fats: 52 }, targets, 1250);
    expect(alerts.find((a) => a.id === 'grasas')).toMatchObject({ kind: 'sello', top: 'ALTO EN', bottom: 'GRASAS' });
  });

  test('sello de exceso de calorías y aviso de agua', () => {
    const alerts = getDailyAlerts({ calories: 2140, proteins: 84, carbs: 160, fats: 40 }, targets, 500);
    expect(alerts.find((a) => a.id === 'calorias')).toMatchObject({ kind: 'sello', top: 'EXCESO DE', bottom: 'CALORÍAS' });
    expect(alerts.find((a) => a.id === 'agua')).toMatchObject({ kind: 'info' });
  });

  test('sin avisos cuando todo está en rango', () => {
    const alerts = getDailyAlerts({ calories: 1500, proteins: 100, carbs: 170, fats: 40 }, targets, 2000);
    expect(alerts).toHaveLength(0);
  });
});

describe('alimentos y momentos', () => {
  test('elige icono por palabra clave', () => {
    expect(getFoodIconName('Arepa con huevos pericos')).toBe('Egg');
    expect(getFoodIconName('Café con leche')).toBe('Coffee');
    expect(getFoodIconName('Salmón a la plancha')).toBe('Fish');
    expect(getFoodIconName('Plato desconocido')).toBe('UtensilsCrossed');
  });

  test('momentos del día con orden y etiqueta', () => {
    expect(MOMENT_ORDER).toEqual(['desayuno', 'almuerzo', 'snack', 'cena']);
    expect(getMoment('ALMUERZO').label).toBe('Almuerzo');
    expect(getMoment('otro').id).toBe('snack');
  });
});

describe('historial de agua', () => {
  beforeEach(() => localStorage.clear());

  test('guarda y lee el agua por día', () => {
    const day = new Date(2026, 9, 9);
    recordWaterForDate(day, 1250);
    expect(getWaterForDate(day)).toBe(1250);
    expect(dateKey(day)).toBe('2026-10-09');
  });

  test('el historial devuelve null en días sin registro', () => {
    const today = new Date(2026, 9, 9);
    recordWaterForDate(today, 750);
    const history = getWaterHistory(3, today);
    expect(history).toHaveLength(3);
    expect(history[2]).toMatchObject({ key: '2026-10-09', ml: 750 });
    expect(history[0].ml).toBeNull();
  });
});

describe('claves de fecha', () => {
  test('lee AAAA-MM-DD como fecha local y es inversa de dateKey', () => {
    const day = parseDateKey('2026-10-09');
    expect([day.getFullYear(), day.getMonth(), day.getDate(), day.getHours()]).toEqual([2026, 9, 9, 0]);
    expect(dateKey(day)).toBe('2026-10-09');
  });

  test('rechaza valores que no son fechas reales', () => {
    expect(parseDateKey('no-es-fecha')).toBeNull();
    expect(parseDateKey('2026-02-31')).toBeNull();
    expect(parseDateKey(null)).toBeNull();
  });
});

describe('texto plano desde markdown', () => {
  test('quita énfasis, código, enlaces y viñetas', () => {
    expect(stripMarkdown('- **Salmón** a la _parrilla_, 120 g')).toBe('Salmón a la parrilla, 120 g');
    expect(stripMarkdown('1. Ver [la guía](https://example.com) y usar `sal`')).toBe('Ver la guía y usar sal');
    expect(stripMarkdown('### Paso final')).toBe('Paso final');
  });

  test('conserva el texto normal y tolera vacíos', () => {
    expect(stripMarkdown('Aceite de oliva, 1 cucharadita')).toBe('Aceite de oliva, 1 cucharadita');
    expect(stripMarkdown(undefined)).toBe('');
  });
});
