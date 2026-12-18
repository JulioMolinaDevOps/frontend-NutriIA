import {
  CalendarDays, ChartLine, ChefHat, HeartPulse, LayoutDashboard, NotebookPen, Settings, ShieldCheck, Sparkles,
} from 'lucide-react';

/** Navegación principal agrupada. `counter` indica qué contador muestra la barra lateral. */
export const NAV_GROUPS = [
  {
    id: 'hoy',
    label: 'Hoy',
    items: [
      { to: '/dashboard', label: 'Panel', icon: LayoutDashboard },
      { to: '/meals', label: 'Diario', icon: NotebookPen, counter: 'meals' },
      { to: '/plans', label: 'Plan semanal', icon: CalendarDays, counter: 'plan' },
    ],
  },
  {
    id: 'ia',
    label: 'Inteligencia',
    items: [
      { to: '/chat', label: 'Asistente IA', icon: Sparkles, ai: true },
      { to: '/recipes', label: 'Recetario', icon: ChefHat, counter: 'recipes' },
    ],
  },
  {
    id: 'seguimiento',
    label: 'Seguimiento',
    items: [
      { to: '/stats', label: 'Estadísticas', icon: ChartLine },
      { to: '/profile', label: 'Perfil clínico', icon: HeartPulse },
    ],
  },
];

export const ACCOUNT_ITEMS = [
  { to: '/settings', label: 'Ajustes', icon: Settings },
  { to: '/admin', label: 'Administración', icon: ShieldCheck, admin: true },
];

const ALL_ITEMS = [
  ...NAV_GROUPS.flatMap((group) => group.items.map((item) => ({ ...item, group: group.label }))),
  ...ACCOUNT_ITEMS.map((item) => ({ ...item, group: 'Cuenta' })),
];

export const findNavItem = (pathname) => ALL_ITEMS.find((item) => pathname.startsWith(item.to));

export const allNavItems = (isAdmin) => ALL_ITEMS.filter((item) => !item.admin || isAdmin);
