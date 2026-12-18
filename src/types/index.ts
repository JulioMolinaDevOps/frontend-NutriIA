export interface UserProfile {
  name: string;
  age: number | null;
  weight: number | null;
  height: number | null;
  gender: 'm' | 'f' | 'o';
  activity_level: 'sedentario' | 'ligero' | 'moderado' | 'activo' | 'muy activo';
  target_weight: number | null;
  food_preference: string;
  micronutrient_preferences?: string[];
  active_conditions?: string[];
  allergies?: string[];
  favorite_ingredients?: string[];
  avoided_foods?: string[];
}

export interface MealLog {
  id?: string | number;
  type: 'desayuno' | 'almuerzo' | 'cena' | 'snack';
  name: string;
  calories: number;
  proteins: number;
  carbs: number;
  fats: number;
  created_at?: string;
}

export interface MacroTotals {
  calories: number;
  proteins: number;
  carbs: number;
  fats: number;
}

export interface HydrationState {
  waterMl: number;
  waterGlasses: number;
}
