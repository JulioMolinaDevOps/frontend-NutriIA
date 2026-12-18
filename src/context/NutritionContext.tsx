import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { useAuth } from './AuthContext';
import { API_URL } from '../services/config';
import { UserProfile, MealLog, MacroTotals } from '../types';
import { calculateNutritionalTargets } from '../utils/nutrition-math';
import { getWaterForDate, recordWaterForDate } from '../utils/water';

interface NutritionContextType {
  userProfile: UserProfile | null;
  loadingProfile: boolean;
  meals: MealLog[];
  loadingMeals: boolean;
  waterMl: number;
  waterGlasses: number;
  todayMeals: MealLog[];
  dailyTotals: MacroTotals;
  fetchProfile: () => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  fetchMeals: () => Promise<void>;
  addMeal: (meal: Omit<MealLog, 'id' | 'created_at'>) => Promise<MealLog>;
  updateMeal: (mealId: string | number, meal: Omit<MealLog, 'id' | 'created_at'>) => Promise<MealLog>;
  deleteMeal: (mealId: string | number) => Promise<void>;
  addWater: (amount: number) => void;
  resetWater: () => void;
  activeDay: string;
  setActiveDay: (day: string) => void;
  planData: any;
  loadingPlan: boolean;
  generateNewPlan: () => Promise<void>;
  selectedObjective: 'lose' | 'maintain' | 'gain';
  setObjective: (obj: 'lose' | 'maintain' | 'gain') => void;
  targets: ReturnType<typeof calculateNutritionalTargets>;
}

const NutritionContext = createContext<NutritionContextType | null>(null);

export const NutritionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const auth = (useAuth as unknown as () => {
    user: any;
    token: string | null;
    loading: boolean;
  })();
  const token = auth?.token;
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [meals, setMeals] = useState<MealLog[]>([]);
  const [loadingMeals, setLoadingMeals] = useState(true);
  const [activeDay, setActiveDay] = useState('Lunes');
  const [planData, setPlanData] = useState<any>(null);
  const [loadingPlan, setLoadingPlan] = useState(true);

  // Objective state for nutritional target
  const [selectedObjective, setSelectedObjective] = useState<'lose' | 'maintain' | 'gain'>('maintain');

  // Hidratación del día: se guarda por fecha para que no arrastre el agua de ayer.
  const [waterMl, setWaterMl] = useState<number>(() => getWaterForDate(new Date()) ?? 0);

  const waterGlasses = useMemo(() => Math.round(waterMl / 250), [waterMl]);

  // Sin datos guardados, las listas clínicas empiezan vacías: nunca se inventan condiciones.
  const defaultMedicalData = useMemo(() => ({
    active_conditions: [] as string[],
    allergies: [] as string[],
    favorite_ingredients: [] as string[],
    avoided_foods: [] as string[]
  }), []);

  // Fetch User Profile
  const fetchProfile = async () => {
    try {
      setLoadingProfile(true);
      const res = await axios.get(`${API_URL}/user/profile`);
      
      // Load lists from localStorage to supplement Mongoose data
      const savedConditions = localStorage.getItem('nutriai_active_conditions');
      const savedAllergies = localStorage.getItem('nutriai_allergies');
      const savedFavorites = localStorage.getItem('nutriai_favorite_ingredients');
      const savedAvoided = localStorage.getItem('nutriai_avoided_foods');

      // Safe JSON Parse Helper
      const safeParse = (val: string | null, fallback: string[]): string[] => {
        if (!val) return fallback;
        try {
          const parsed = JSON.parse(val);
          return Array.isArray(parsed) ? parsed : fallback;
        } catch {
          return fallback;
        }
      };

      const profileData: UserProfile = {
        name: res.data?.name || '',
        age: res.data?.age || null,
        weight: res.data?.weight || null,
        height: res.data?.height || null,
        gender: res.data?.gender || 'm',
        activity_level: res.data?.activity_level || 'moderado',
        target_weight: res.data?.target_weight || null,
        food_preference: res.data?.food_preference || 'ninguna',
        micronutrient_preferences: Array.isArray(res.data?.micronutrient_preferences) ? res.data.micronutrient_preferences : [],
        active_conditions: Array.isArray(res.data?.active_conditions)
          ? res.data.active_conditions
          : safeParse(savedConditions, defaultMedicalData.active_conditions),
        allergies: safeParse(savedAllergies, defaultMedicalData.allergies),
        favorite_ingredients: safeParse(savedFavorites, defaultMedicalData.favorite_ingredients),
        avoided_foods: safeParse(savedAvoided, defaultMedicalData.avoided_foods)
      };

      setUserProfile(profileData);

      // Deduce objective
      const w = parseFloat(res.data?.weight) || 70;
      const tw = parseFloat(res.data?.target_weight) || w;
      if (tw < w - 1) {
        setSelectedObjective('lose');
      } else if (tw > w + 1) {
        setSelectedObjective('gain');
      } else {
        setSelectedObjective('maintain');
      }

    } catch (err) {
      console.error('Error loading profile context:', err);
    } finally {
      setLoadingProfile(false);
    }
  };

  // Update Profile
  const updateProfile = async (updates: Partial<UserProfile>) => {
    try {
      // Split off metadata and database properties
      const dbPayload = {
        name: updates.name,
        age: updates.age,
        weight: updates.weight,
        height: updates.height,
        gender: updates.gender,
        activity_level: updates.activity_level,
        target_weight: updates.target_weight,
        food_preference: updates.food_preference,
        micronutrient_preferences: updates.micronutrient_preferences,
        active_conditions: updates.active_conditions
      };

      const res = await axios.put(`${API_URL}/user/profile`, dbPayload);

      // Save list updates in localStorage
      if (updates.active_conditions !== undefined) {
        localStorage.setItem('nutriai_active_conditions', JSON.stringify(updates.active_conditions));
      }
      if (updates.allergies !== undefined) {
        localStorage.setItem('nutriai_allergies', JSON.stringify(updates.allergies));
      }
      if (updates.favorite_ingredients !== undefined) {
        localStorage.setItem('nutriai_favorite_ingredients', JSON.stringify(updates.favorite_ingredients));
      }
      if (updates.avoided_foods !== undefined) {
        localStorage.setItem('nutriai_avoided_foods', JSON.stringify(updates.avoided_foods));
      }

      setUserProfile(prev => {
        if (!prev) return null;
        return {
          ...prev,
          ...res.data,
          active_conditions: updates.active_conditions !== undefined ? updates.active_conditions : prev.active_conditions,
          allergies: updates.allergies !== undefined ? updates.allergies : prev.allergies,
          favorite_ingredients: updates.favorite_ingredients !== undefined ? updates.favorite_ingredients : prev.favorite_ingredients,
          avoided_foods: updates.avoided_foods !== undefined ? updates.avoided_foods : prev.avoided_foods
        };
      });

    } catch (err) {
      console.error('Error updating profile context:', err);
      throw err;
    }
  };

  // Fetch Meals
  const fetchMeals = async () => {
    try {
      setLoadingMeals(true);
      const res = await axios.get(`${API_URL}/meals`);
      setMeals(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Error loading meals context:', err);
      setMeals([]);
    } finally {
      setLoadingMeals(false);
    }
  };

  // Fetch AI Nutritional Plan
  const fetchPlan = async () => {
    try {
      setLoadingPlan(true);
      const res = await axios.get(`${API_URL}/plans`);
      setPlanData(res.data?.plan || null);
    } catch (err) {
      console.error('Error loading plans context:', err);
      setPlanData(null);
    } finally {
      setLoadingPlan(false);
    }
  };

  // Regenerate plan with IA
  const generateNewPlan = async () => {
    try {
      setLoadingPlan(true);
      const res = await axios.post(`${API_URL}/plans/generate`);
      setPlanData(res.data.plan);
    } catch (err) {
      console.error('Error generating AI plan context:', err);
      throw err;
    } finally {
      setLoadingPlan(false);
    }
  };

  // Add meal
  const addMeal = async (mealPayload: Omit<MealLog, 'id' | 'created_at'>) => {
    try {
      const res = await axios.post(`${API_URL}/meals`, mealPayload);
      const newMeal = res.data;
      setMeals(prev => [newMeal, ...prev]);
      return newMeal;
    } catch (err) {
      console.error('Error adding meal context:', err);
      throw err;
    }
  };

  // Update meal
  const updateMeal = async (mealId: string | number, mealPayload: Omit<MealLog, 'id' | 'created_at'>) => {
    try {
      const res = await axios.put(`${API_URL}/meals/${mealId}`, mealPayload);
      const updatedMeal = res.data;
      setMeals(prev => prev.map(meal => (String(meal.id) === String(mealId) ? updatedMeal : meal)));
      return updatedMeal;
    } catch (err) {
      console.error('Error updating meal context:', err);
      throw err;
    }
  };

  // Delete meal
  const deleteMeal = async (mealId: string | number) => {
    try {
      await axios.delete(`${API_URL}/meals/${mealId}`);
      setMeals(prev => prev.filter(meal => String(meal.id) !== String(mealId)));
    } catch (err) {
      console.error('Error deleting meal context:', err);
      throw err;
    }
  };

  // Water tracking actions
  const addWater = (amount: number) => {
    setWaterMl(prev => {
      const newVal = Math.min(prev + amount, 4000);
      recordWaterForDate(new Date(), newVal);
      localStorage.setItem('nutriai_water_ml_today', newVal.toString());
      localStorage.setItem('nutriai_water_today', Math.round(newVal / 250).toString());
      return newVal;
    });
  };

  const resetWater = () => {
    setWaterMl(0);
    recordWaterForDate(new Date(), 0);
    localStorage.setItem('nutriai_water_ml_today', '0');
    localStorage.setItem('nutriai_water_today', '0');
  };

  const targets = useMemo(() => calculateNutritionalTargets(userProfile), [userProfile]);

  const setObjective = (obj: 'lose' | 'maintain' | 'gain') => {
    setSelectedObjective(obj);
    if (userProfile) {
      const w = userProfile.weight || 70;
      let tw = w;
      if (obj === 'lose') tw = w - 5;
      if (obj === 'gain') tw = w + 5;
      updateProfile({ target_weight: tw });
    }
  };

  // Carga todo cuando hay sesión validada. Depende de la existencia del usuario y no del
  // objeto: refrescar el perfil en AuthContext no debe repetir todas las peticiones.
  const hasUser = Boolean(auth?.user);
  useEffect(() => {
    // Wait until AuthContext finishes validating the token
    if (auth?.loading) return;

    if (token && hasUser) {
      fetchProfile();
      fetchMeals();
      fetchPlan();
    } else {
      setUserProfile(null);
      setMeals([]);
      setPlanData(null);
      setLoadingProfile(false);
      setLoadingMeals(false);
      setLoadingPlan(false);
    }
  }, [token, auth?.loading, hasUser]);

  // Filter today's meals
  const todayStr = useMemo(() => new Date().toDateString(), []);
  const todayMeals = useMemo(() => {
    return meals.filter(meal => meal.created_at && new Date(meal.created_at).toDateString() === todayStr);
  }, [meals, todayStr]);

  // Calculate accumulated daily totals
  const dailyTotals = useMemo(() => {
    return todayMeals.reduce(
      (acc, curr) => {
        acc.calories += curr.calories;
        acc.proteins += curr.proteins;
        acc.carbs += curr.carbs;
        acc.fats += curr.fats;
        return acc;
      },
      { calories: 0, proteins: 0, carbs: 0, fats: 0 }
    );
  }, [todayMeals]);

  return (
    <NutritionContext.Provider
      value={{
        userProfile,
        loadingProfile,
        meals,
        loadingMeals,
        waterMl,
        waterGlasses,
        todayMeals,
        dailyTotals,
        fetchProfile,
        updateProfile,
        fetchMeals,
        addMeal,
        updateMeal,
        deleteMeal,
        addWater,
        resetWater,
        activeDay,
        setActiveDay,
        planData,
        loadingPlan,
        generateNewPlan,
        selectedObjective,
        setObjective,
        targets
      }}
    >
      {children}
    </NutritionContext.Provider>
  );
};

export const useNutrition = () => {
  const context = useContext(NutritionContext);
  if (!context) {
    throw new Error('useNutrition must be used within a NutritionProvider');
  }
  return context;
};
