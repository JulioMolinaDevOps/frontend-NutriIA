import { createContext, useContext } from 'react';

/** Acciones globales de la estructura de la app (registrar comida, paleta de comandos). */
export const ShellContext = createContext({
  openMealForm: () => {},
  openCommandPalette: () => {},
});

export const useShell = () => useContext(ShellContext);
