import { beforeEach, describe, expect, test } from 'vitest';
import { applyTheme, persistThemePreference, readThemePreference, resolveTheme } from '../src/utils/theme.js';

describe('preferencia de tema', () => {
  beforeEach(() => localStorage.clear());

  test('usa el sistema si no hay nada guardado', () => {
    expect(readThemePreference()).toBe('system');
  });

  test('migra la clave antigua nutriai_dark_mode', () => {
    localStorage.setItem('nutriai_dark_mode', 'true');
    expect(readThemePreference()).toBe('dark');
    persistThemePreference('dark');
    expect(localStorage.getItem('nutriai_theme')).toBe('dark');
    expect(localStorage.getItem('nutriai_dark_mode')).toBeNull();
  });

  test('ignora valores guardados no válidos', () => {
    localStorage.setItem('nutriai_theme', 'sepia');
    expect(readThemePreference()).toBe('system');
  });

  test('resuelve "system" con la preferencia del sistema', () => {
    expect(resolveTheme('system', true)).toBe('dark');
    expect(resolveTheme('system', false)).toBe('light');
    expect(resolveTheme('dark', false)).toBe('dark');
    expect(resolveTheme('light', true)).toBe('light');
  });

  test('aplica la clase dark y el color de la barra del navegador', () => {
    const meta = document.createElement('meta');
    meta.setAttribute('name', 'theme-color');
    document.head.appendChild(meta);
    applyTheme('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(meta.getAttribute('content')).toBe('#0B1712');
    applyTheme('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(meta.getAttribute('content')).toBe('#F3F4EC');
    meta.remove();
  });
});
