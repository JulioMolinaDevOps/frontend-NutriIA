import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import axios from 'axios';
import { resetRecipesCache } from '../hooks/useRecipes';
import { API_URL } from '../services/config';

const AuthContext = createContext(null);
const TOKEN_KEY = 'nutriai_token';

// La cabecera se aplica de forma síncrona: los proveedores hijos (NutritionContext)
// ejecutan sus efectos antes que este y ya piden datos con el token nuevo.
function applySession(token) {
  if (token) {
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    delete axios.defaults.headers.common['Authorization'];
    localStorage.removeItem(TOKEN_KEY);
  }
}

const apiError = (err, fallback) => new Error(err.response?.data?.error || fallback, { cause: err });

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => {
    const stored = localStorage.getItem(TOKEN_KEY) || null;
    applySession(stored);
    return stored;
  });
  // Solo hay algo que validar si al abrir la app ya existía un token guardado.
  const [loading, setLoading] = useState(() => Boolean(token));

  const logout = useCallback(() => {
    resetRecipesCache();
    applySession(null);
    setToken(null);
    setUser(null);
  }, []);

  // Carga el perfil del usuario al iniciar o al cambiar el token.
  useEffect(() => {
    if (!token) return undefined;
    let active = true;
    axios
      .get(`${API_URL}/user/profile`)
      .then((res) => {
        if (!active) return;
        setUser(res.data);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        console.error('Failed to load profile:', err.response?.data?.error || err.message);
        // Token vencido o inválido
        setLoading(false);
        logout();
      });
    return () => {
      active = false;
    };
  }, [token, logout]);

  const login = async (email, password) => {
    try {
      const res = await axios.post(`${API_URL}/auth/login`, { email, password });
      applySession(res.data.token);
      setToken(res.data.token);
      setUser(res.data.user);
      return res.data.user;
    } catch (err) {
      throw apiError(err, 'Error al iniciar sesión. Inténtalo de nuevo.');
    }
  };

  const register = async (userData) => {
    try {
      const res = await axios.post(`${API_URL}/auth/register`, userData);
      applySession(res.data.token);
      setToken(res.data.token);
      setUser(res.data.user);
      return res.data.user;
    } catch (err) {
      throw apiError(err, 'Error al registrarse. Inténtalo de nuevo.');
    }
  };

  const requestPasswordReset = async (email) => {
    try {
      const res = await axios.post(`${API_URL}/auth/forgot-password`, { email });
      return res.data;
    } catch (err) {
      throw apiError(err, 'No se pudo solicitar el restablecimiento.');
    }
  };

  const resetPassword = async (resetToken, password) => {
    try {
      const res = await axios.post(`${API_URL}/auth/reset-password`, { token: resetToken, password });
      return res.data;
    } catch (err) {
      throw apiError(err, 'No se pudo actualizar la contraseña.');
    }
  };

  const updateProfile = async (updatedData) => {
    try {
      const res = await axios.put(`${API_URL}/user/profile`, updatedData);
      setUser(res.data);
      return res.data;
    } catch (err) {
      throw apiError(err, 'Error al actualizar el perfil.');
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, updateProfile, requestPasswordReset, resetPassword }}>
      {children}
    </AuthContext.Provider>
  );
};

// El hook vive junto a su proveedor; esto solo afecta la granularidad de Fast Refresh.
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de un AuthProvider');
  }
  return context;
};
