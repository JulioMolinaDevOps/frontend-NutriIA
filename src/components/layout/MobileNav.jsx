import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Menu, NotebookPen, Plus, Sparkles } from 'lucide-react';
import { cn } from '../../utils/cn';
import { useShell } from './ShellContext';

const linkClass = ({ isActive }) =>
  cn('flex flex-col items-center gap-0.5 rounded-widget py-1.5 text-cifra-sm font-medium', isActive ? 'text-marca' : 'text-tinta-3');

/** Barra inferior en móvil: cuatro destinos y el botón Registrar en el centro. */
export function MobileNav({ onOpenMenu }) {
  const { openMealForm } = useShell();
  return (
    <nav
      aria-label="Navegación móvil"
      className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 items-center border-t border-linea bg-superficie/95 px-2 pt-2 backdrop-blur-md lg:hidden"
      style={{ paddingBottom: 'calc(0.5rem + env(safe-area-inset-bottom, 0px))' }}
    >
      <NavLink to="/dashboard" className={linkClass}>
        <LayoutDashboard size={22} strokeWidth={1.75} aria-hidden="true" />
        Panel
      </NavLink>
      <NavLink to="/meals" className={linkClass}>
        <NotebookPen size={22} strokeWidth={1.75} aria-hidden="true" />
        Diario
      </NavLink>
      <button
        type="button"
        onClick={() => openMealForm()}
        aria-label="Registrar comida"
        className="mx-auto flex size-[52px] items-center justify-center rounded-full bg-lima text-sobre-lima shadow-flotante"
      >
        <Plus size={24} strokeWidth={2.25} aria-hidden="true" />
      </button>
      <NavLink to="/chat" className={linkClass}>
        <Sparkles size={22} strokeWidth={1.75} aria-hidden="true" className="text-pomelo-tinta" />
        Asistente
      </NavLink>
      <button type="button" onClick={onOpenMenu} className="flex flex-col items-center gap-0.5 py-1.5 text-cifra-sm font-medium text-tinta-3">
        <Menu size={22} strokeWidth={1.75} aria-hidden="true" />
        Más
      </button>
    </nav>
  );
}
