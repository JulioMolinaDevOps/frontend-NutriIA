import { useCallback, useEffect, useState } from 'react';
import { recipeService } from '../services/api';

const EVENT = 'nutriai:recipes-changed';
let cache = null;
let inflight = null;

/** Vacía la caché al cerrar sesión para no mostrar recetas de otra cuenta. */
export function resetRecipesCache() {
  cache = null;
  inflight = null;
}

/** Avisa al resto de la app (barra lateral, paleta, diario) que cambió el recetario. */
export function publishRecipes(recipes) {
  cache = recipes;
  window.dispatchEvent(new CustomEvent(EVENT, { detail: recipes }));
}

/** Agrega una receta recién creada al inicio: el backend las ordena de la más nueva a la más antigua. */
export const addRecipeToCache = (recipe) => publishRecipes([recipe, ...(cache ?? [])]);

export const removeRecipeFromCache = (id) => publishRecipes((cache ?? []).filter((recipe) => String(recipe.id) !== String(id)));

/** Una sola petición aunque varios componentes monten a la vez (barra lateral, panel, diario). */
function loadRecipes() {
  if (!inflight) {
    inflight = recipeService
      .getRecipes()
      .then((res) => {
        publishRecipes(Array.isArray(res.data) ? res.data : []);
        return cache;
      })
      .finally(() => {
        inflight = null;
      });
  }
  return inflight;
}

/** Recetas del usuario con caché compartida en la sesión. */
export function useRecipes({ enabled = true } = {}) {
  const [recipes, setRecipes] = useState(cache ?? []);
  const [loading, setLoading] = useState(enabled && cache === null);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      await loadRecipes();
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const onChange = (event) => setRecipes(event.detail);
    window.addEventListener(EVENT, onChange);
    if (enabled && cache === null) {
      loadRecipes()
        .then((list) => {
          if (active) setRecipes(list);
        })
        .catch((err) => {
          if (active) setError(err);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }
    return () => {
      active = false;
      window.removeEventListener(EVENT, onChange);
    };
  }, [enabled]);

  return { recipes, loading, error, refresh, setRecipes: publishRecipes };
}

export const findRecipeByName = (recipes, name = '') =>
  recipes.find((recipe) => recipe.name?.trim().toLowerCase() === name.trim().toLowerCase());
