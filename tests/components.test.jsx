// @vitest-environment jsdom

import { describe, test, expect, vi, beforeEach } from 'vitest';
import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';

vi.mock('axios', () => {
  const client = () => ({
    get: vi.fn(() => Promise.resolve({ data: [] })),
    post: vi.fn(() => Promise.resolve({ data: {} })),
    put: vi.fn(() => Promise.resolve({ data: {} })),
    delete: vi.fn(() => Promise.resolve({ data: {} })),
    interceptors: { request: { use: vi.fn() }, response: { use: vi.fn() } },
  });
  const mockAxios = {
    ...client(),
    defaults: { headers: { common: {} } },
    create: vi.fn(client),
    isCancel: vi.fn(() => false),
  };
  return { default: mockAxios, ...mockAxios };
});

import axios from 'axios';
import { AuthProvider, useAuth } from '../src/context/AuthContext.jsx';
import { NutritionProvider } from '../src/context/NutritionContext.tsx';
import { NotificationProvider } from '../src/context/NotificationContext.jsx';
import Login from '../src/pages/Login/index.jsx';
import Register from '../src/pages/Register/index.jsx';
import Dashboard from '../src/pages/Dashboard/index.jsx';

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
});

function renderWithProviders(ui, { route = '/' } = {}) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <NotificationProvider>
        <AuthProvider>
          <NutritionProvider>{ui}</NutritionProvider>
        </AuthProvider>
      </NotificationProvider>
    </MemoryRouter>
  );
}

describe('Inicio de sesión', () => {
  test('muestra correo, contraseña y el botón de entrar', () => {
    renderWithProviders(<Login />);
    expect(screen.getByLabelText(/^correo electrónico/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^contraseña/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /iniciar sesión/i })).toBeInTheDocument();
  });

  test('avisa si el correo está vacío', async () => {
    renderWithProviders(<Login />);
    await userEvent.click(screen.getByRole('button', { name: /iniciar sesión/i }));
    expect(await screen.findByText(/el correo electrónico es obligatorio/i)).toBeInTheDocument();
    expect(axios.post).not.toHaveBeenCalled();
  });

  test('envía las credenciales a la API', async () => {
    axios.post.mockResolvedValue({ data: { token: 'fake-token', user: { id: 1, name: 'Test' } } });
    renderWithProviders(<Login />);
    await userEvent.type(screen.getByLabelText(/^correo electrónico/i), 'test@nutriai.com');
    await userEvent.type(screen.getByLabelText(/^contraseña/i), 'Pass1234!');
    await userEvent.click(screen.getByRole('button', { name: /iniciar sesión/i }));
    await waitFor(() =>
      expect(axios.post).toHaveBeenCalledWith(expect.stringContaining('/api/auth/login'), { email: 'test@nutriai.com', password: 'Pass1234!' })
    );
  });

  test('muestra el error que devuelve la API', async () => {
    axios.post.mockRejectedValue({ response: { data: { error: 'Credenciales incorrectas.' } } });
    renderWithProviders(<Login />);
    await userEvent.type(screen.getByLabelText(/^correo electrónico/i), 'bad@test.com');
    await userEvent.type(screen.getByLabelText(/^contraseña/i), 'wrongpass');
    await userEvent.click(screen.getByRole('button', { name: /iniciar sesión/i }));
    expect(await screen.findByText(/credenciales incorrectas/i)).toBeInTheDocument();
  });
});

describe('Registro en cuatro pasos', () => {
  test('no avanza sin nombre, correo y contraseña', async () => {
    renderWithProviders(<Register />);
    await userEvent.click(screen.getByRole('button', { name: /siguiente/i }));
    expect(await screen.findByText(/completa tu nombre, correo y contraseña/i)).toBeInTheDocument();
  });

  test('recorre los pasos y crea la cuenta con los datos del formulario', async () => {
    axios.post.mockResolvedValue({ data: { token: 'token123', user: { id: 2, name: 'Nueva' } } });
    renderWithProviders(<Register />);

    await userEvent.type(screen.getByLabelText(/^nombre completo/i), 'Nueva Usuaria');
    await userEvent.type(screen.getByLabelText(/^correo electrónico/i), 'nueva@nutriai.com');
    await userEvent.type(screen.getByLabelText(/^contraseña/i), 'NewPass123!');
    await userEvent.click(screen.getByRole('button', { name: /siguiente/i }));

    expect(await screen.findByLabelText(/^peso objetivo/i)).toHaveValue(65);
    await userEvent.click(screen.getByRole('button', { name: /siguiente/i }));
    expect(await screen.findByText(/nivel de actividad/i)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /siguiente/i }));
    await userEvent.click(await screen.findByRole('button', { name: /hipertensión/i }));
    await userEvent.click(screen.getByRole('button', { name: /crear cuenta/i }));

    await waitFor(() =>
      expect(axios.post).toHaveBeenCalledWith(
        expect.stringContaining('/api/auth/register'),
        expect.objectContaining({ email: 'nueva@nutriai.com', gender: 'f', age: 28, target_weight: 65, active_conditions: ['hipertension'] })
      )
    );
  });
});

describe('AuthContext', () => {
  test('no hay token si no se ha iniciado sesión', () => {
    const TokenProbe = () => {
      const { token } = useAuth();
      return <div data-testid="token">{token || 'sin-token'}</div>;
    };
    render(
      <AuthProvider>
        <TokenProbe />
      </AuthProvider>
    );
    expect(screen.getByTestId('token').textContent).toBe('sin-token');
  });
});

describe('Panel con datos del usuario', () => {
  test('saluda por el nombre y lista las comidas de hoy', async () => {
    localStorage.setItem('nutriai_token', 'fake-jwt-token');
    axios.get.mockImplementation((url) => {
      if (url.includes('/user/profile')) return Promise.resolve({ data: { name: 'Juan Pérez', weight: 75, height: 178, age: 30, gender: 'm', target_weight: 72 } });
      if (url.includes('/meals')) {
        return Promise.resolve({ data: [{ id: 1, type: 'desayuno', name: 'Avena con banano', calories: 350, proteins: 12, carbs: 55, fats: 8, created_at: new Date().toISOString() }] });
      }
      return Promise.resolve({ data: {} });
    });

    renderWithProviders(<Dashboard />);
    expect(await screen.findByRole('heading', { name: /juan/i })).toBeInTheDocument();
    expect(screen.getByText('Avena con banano')).toBeInTheDocument();
  });
});
