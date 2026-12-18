import { useSyncExternalStore } from 'react';

// Recharts pinta con atributos SVG, que no resuelven var(); se leen los tokens ya calculados.
const TOKENS = ['primario', 'peligro', 'proteina', 'carbohidratos', 'grasas', 'agua', 'linea', 'tinta-2', 'tinta-3', 'superficie', 'pozo', 'lima', 'marca'];

const subscribe = (callback) => {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  return () => observer.disconnect();
};

const getSnapshot = () => document.documentElement.className;

function readColors() {
  const styles = getComputedStyle(document.documentElement);
  return Object.fromEntries(TOKENS.map((token) => [token, `rgb(${styles.getPropertyValue(`--${token}`).trim()})`]));
}

/** Colores del sistema para gráficos; se vuelven a leer cuando cambia el tema (clase de <html>). */
export function useChartColors() {
  useSyncExternalStore(subscribe, getSnapshot, () => '');
  return readColors();
}
