// @vitest-environment jsdom
import { describe, test, expect, vi } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { Button, ConfirmDialog, NutritionLabel, Dial, SegmentedControl, Input, Seal, Chip, RangeBar } from '../src/components/ui';

describe('Button', () => {
  test('en carga queda deshabilitado y marcado como ocupado', () => {
    render(<Button loading>Guardar comida</Button>);
    const button = screen.getByRole('button', { name: /guardar comida/i });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
  });

  test('con `to` se renderiza como enlace', () => {
    render(
      <MemoryRouter>
        <Button to="/meals">Abrir diario</Button>
      </MemoryRouter>
    );
    expect(screen.getByRole('link', { name: /abrir diario/i })).toHaveAttribute('href', '/meals');
  });
});

describe('ConfirmDialog', () => {
  test('llama a onConfirm y onCancel', async () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    render(
      <ConfirmDialog open title="Eliminar alimento" description="No se puede deshacer." confirmLabel="Eliminar" onConfirm={onConfirm} onCancel={onCancel} />
    );
    expect(screen.getByRole('dialog', { name: /eliminar alimento/i })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Eliminar' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  test('Escape cierra el diálogo', () => {
    const onCancel = vi.fn();
    render(<ConfirmDialog open title="Eliminar receta" onConfirm={() => {}} onCancel={onCancel} />);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onCancel).toHaveBeenCalled();
  });
});

describe('NutritionLabel', () => {
  test('muestra filas, porcentajes y marca el exceso', () => {
    render(
      <NutritionLabel
        title="Etiqueta del día"
        rows={[
          { key: 'kcal', label: 'Energía', value: '1.296 kcal', percent: 74, emphasis: true },
          { key: 'fats', label: 'Grasas', value: '52 g', percent: 102, macro: 'grasas', over: true },
        ]}
      />
    );
    expect(screen.getByText('Etiqueta del día')).toBeInTheDocument();
    expect(screen.getByRole('rowheader', { name: 'Energía' })).toBeInTheDocument();
    const over = screen.getByText('102 %');
    expect(over.className).toMatch(/text-peligro/);
  });
});

describe('Dial y Seal', () => {
  test('el dial expone su lectura accesible', () => {
    render(
      <Dial value={1296} max={1745} label="1.296 de 1.745 kcal, 74 % de la meta">
        <span>74 %</span>
      </Dial>
    );
    expect(screen.getByRole('img', { name: /1\.296 de 1\.745 kcal/ })).toBeInTheDocument();
  });

  test('el sello nombra la advertencia', () => {
    render(<Seal top="ALTO EN" bottom="GRASAS" />);
    expect(screen.getByRole('img', { name: 'sello de advertencia: alto en grasas' })).toBeInTheDocument();
  });

  test('el rango de referencia describe valor y zona', () => {
    render(<RangeBar label="IMC" value={23.5} min={15} max={35} low={18.5} high={24.9} format={(n) => String(n).replace('.', ',')} />);
    expect(screen.getByRole('img', { name: 'IMC: 23,5. Rango de referencia de 18,5 a 24,9.' })).toBeInTheDocument();
  });
});

describe('Controles', () => {
  function Wrapper() {
    const [value, setValue] = useState('light');
    return (
      <SegmentedControl
        label="Tema"
        value={value}
        onChange={setValue}
        options={[
          { value: 'light', label: 'Claro' },
          { value: 'dark', label: 'Oscuro' },
          { value: 'system', label: 'Sistema' },
        ]}
      />
    );
  }

  test('el control segmentado se mueve con las flechas', () => {
    render(<Wrapper />);
    const claro = screen.getByRole('radio', { name: 'Claro' });
    expect(claro).toHaveAttribute('aria-checked', 'true');
    fireEvent.keyDown(claro, { key: 'ArrowRight' });
    expect(screen.getByRole('radio', { name: 'Oscuro' })).toHaveAttribute('aria-checked', 'true');
  });

  test('el campo asocia etiqueta, ayuda y error', () => {
    render(<Input id="kcal" label="Energía" unit="kcal" hint="Por porción" error="Escribe un número" />);
    const input = screen.getByLabelText('Energía');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAttribute('aria-describedby', 'kcal-error');
    expect(screen.getByRole('alert')).toHaveTextContent('Escribe un número');
  });

  test('el chip interactivo comunica su estado', async () => {
    const onClick = vi.fn();
    render(<Chip selected onClick={onClick}>Vegano</Chip>);
    const chip = screen.getByRole('button', { name: 'Vegano' });
    expect(chip).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(chip);
    expect(onClick).toHaveBeenCalled();
  });
});
