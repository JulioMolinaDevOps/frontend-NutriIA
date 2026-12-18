import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Outlet, useLocation } from 'react-router-dom';
import { MealFormSheet } from '../meals/MealFormSheet';
import { PageLoader } from '../ui';
import { useDialogBehavior } from '../../hooks/useDialogBehavior';
import { CommandPalette } from './CommandPalette';
import { MobileNav } from './MobileNav';
import { ShellContext } from './ShellContext';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

const COLLAPSE_KEY = 'nutriai_sidebar_collapsed';

const readCollapsed = () => {
  try {
    return localStorage.getItem(COLLAPSE_KEY) === 'true';
  } catch {
    return false;
  }
};

function MobileDrawer({ open, onClose }) {
  const panelRef = useRef(null);
  useDialogBehavior(open, onClose, panelRef);
  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-[90] lg:hidden">
      <div className="absolute inset-0 animate-fundido bg-velo/50" onClick={onClose} aria-hidden="true" />
      <div ref={panelRef} role="dialog" aria-modal="true" aria-label="Menú" className="absolute inset-y-0 left-0 max-w-[86vw] animate-aparecer">
        <Sidebar mobile onClose={onClose} onNavigate={onClose} />
      </div>
    </div>,
    document.body
  );
}

/** Estructura de la app autenticada: barra lateral, barra superior, contenido y acciones globales. */
export default function AppShell() {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(readCollapsed);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [mealForm, setMealForm] = useState({ open: false, meal: null, type: undefined, key: 0 });
  const [lastPath, setLastPath] = useState(location.pathname);

  // Al cambiar de ruta se cierra el menú móvil (estado derivado, sin efecto en cascada).
  if (lastPath !== location.pathname) {
    setLastPath(location.pathname);
    setDrawerOpen(false);
  }

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [location.pathname]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const toggleCollapsed = useCallback(() => {
    setCollapsed((value) => {
      try {
        localStorage.setItem(COLLAPSE_KEY, String(!value));
      } catch {
        // Preferencia solo en memoria.
      }
      return !value;
    });
  }, []);

  const shell = useMemo(
    () => ({
      // Cada apertura usa una key nueva: el formulario arranca limpio sin efectos de reinicio.
      openMealForm: ({ meal = null, type } = {}) => setMealForm((state) => ({ open: true, meal, type, key: state.key + 1 })),
      openCommandPalette: () => setPaletteOpen(true),
    }),
    []
  );

  return (
    <ShellContext.Provider value={shell}>
      <a
        href="#contenido"
        className="sr-only-focusable fixed left-4 top-4 z-[200] rounded-full bg-lima px-4 py-2 text-boton font-semibold text-sobre-lima"
      >
        Saltar al contenido
      </a>
      <div className="flex min-h-screen bg-crema">
        <div className="sticky top-0 hidden h-screen shrink-0 lg:block">
          <Sidebar collapsed={collapsed} onToggleCollapse={toggleCollapsed} />
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          <TopBar onOpenSidebar={() => setDrawerOpen(true)} />
          <main id="contenido" tabIndex={-1} className="mx-auto w-full max-w-[1280px] flex-1 px-4 pb-28 pt-2 focus:outline-none sm:px-6 lg:px-8 lg:pb-12">
            <Suspense fallback={<PageLoader />}>
              <Outlet />
            </Suspense>
          </main>
        </div>
      </div>
      <MobileNav onOpenMenu={() => setDrawerOpen(true)} />
      <MobileDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
      <MealFormSheet
        key={mealForm.key}
        open={mealForm.open}
        meal={mealForm.meal}
        defaultType={mealForm.type}
        onClose={() => setMealForm((state) => ({ ...state, open: false }))}
      />
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </ShellContext.Provider>
  );
}
