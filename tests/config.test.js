import { describe, test, expect } from 'vitest';
import { resolveApiUrl, API_URL } from '../src/services/config.js';

describe('resolveApiUrl', () => {
  test('usa /api relativo cuando no hay VITE_API_URL', () => {
    expect(resolveApiUrl(undefined)).toBe('/api');
    expect(resolveApiUrl('')).toBe('/api');
  });

  test('agrega el sufijo /api si falta', () => {
    expect(resolveApiUrl('https://api.nutriai.co')).toBe('https://api.nutriai.co/api');
    expect(resolveApiUrl('https://api.nutriai.co/')).toBe('https://api.nutriai.co/api');
  });

  test('respeta una URL que ya termina en /api', () => {
    expect(resolveApiUrl('http://localhost:5000/api')).toBe('http://localhost:5000/api');
  });

  test('la aplicación apunta a /api por defecto', () => {
    expect(API_URL).toBe('/api');
  });
});
