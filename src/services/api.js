import axios from 'axios';
import { API_URL } from './config';

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptores para manejo global de errores y tokens
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('nutriai_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('nutriai_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const aiService = {
  chat: (message, options = {}) => 
    apiClient.post('/ai/chat', { message }, options),
};

export const nutritionService = {
  getProfile: () => apiClient.get('/user/profile'),
  updateProfile: (data) => apiClient.put('/user/profile', data),
  getMeals: () => apiClient.get('/meals'),
  addMeal: (meal) => apiClient.post('/meals', meal),
  updateMeal: (id, meal) => apiClient.put(`/meals/${id}`, meal),
  deleteMeal: (id) => apiClient.delete(`/meals/${id}`),
  getPlan: () => apiClient.get('/plans'),
  generatePlan: () => apiClient.post('/plans/generate'),
};

export const recipeService = {
  getRecipes: () => apiClient.get('/recipes'),
  createRecipe: (recipe) => apiClient.post('/recipes', recipe),
  deleteRecipe: (id) => apiClient.delete(`/recipes/${id}`),
};

export default apiClient;
