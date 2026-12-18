import { useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { ChefHat, CornerDownLeft, GlassWater, Moon, Plus, Search, Sparkles, Sun, Wand2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNutrition } from '../../context/NutritionContext';
import { useNotificationSystem } from '../../context/NotificationContext';
import { useTheme } from '../../context/ThemeContext';
import { useRecipes } from '../../hooks/useRecipes';
import { formatKcal } from '../../utils/format';
import { GLASS_ML } from '../../utils/nutrition-math';
import { cn } from '../../utils/cn';
import { useDialogBehavior } from '../../hooks/useDialogBehavior';
import { allNavItems } from './navigation';
import { useShell } from './ShellContext';

const normalize = (text = '') => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Paleta de comandos (Ctrl K): navegar, registrar y buscar recetas desde el teclado. */
export function CommandPalette({ open, onClose }) {
  // Se monta en cada apertura: la búsqueda y la selección empiezan limpias.
  return open ? <PaletteDialog onClose={onClose} /> : null;
}

function PaletteDialog({ onClose }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addWater } = useNutrition();
  const { triggerToast } = useNotificationSystem();
  const { resolved, toggle } = useTheme();
  const { openMealForm } = useShell();
  const { recipes } = useRecipes();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const panelRef = useRef(null);
  const inputRef = useRef(null);
  const listId = useId();
  useDialogBehavior(true, onClose, panelRef, inputRef);

  const groups = useMemo(() => {
    const q = normalize(query.trim());
    const matches = (label) => !q || normalize(label).includes(q);

    const actions = [
      { id: 'registrar', label: 'Registrar comida', icon: Plus, run: () => openMealForm() },
      {
        id: 'agua',
        label: 'Añadir un vaso de agua',
        icon: GlassWater,
        run: () => {
          addWater(GLASS_ML);
          triggerToast('Vaso de agua registrado.', 'success');
        },
      },
      { id: 'ia', label: 'Preguntar a la IA', icon: Sparkles, run: () => navigate('/chat') },
      { id: 'plan', label: 'Generar plan semanal con IA', icon: Wand2, run: () => navigate('/plans') },
      { id: 'tema', label: resolved === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro', icon: resolved === 'dark' ? Sun : Moon, run: toggle },
    ].filter((item) => matches(item.label));

    const sections = allNavItems(user?.role === 'admin')
      .map((item) => ({ id: item.to, label: item.label, hint: item.group, icon: item.icon, run: () => navigate(item.to) }))
      .filter((item) => matches(item.label));

    const recipeItems = q
      ? recipes
          .filter((recipe) => normalize(recipe.name).includes(q) || recipe.ingredients?.some((ing) => normalize(ing).includes(q)))
          .slice(0, 6)
          .map((recipe) => ({
            id: `receta-${recipe.id}`,
            label: recipe.name,
            hint: formatKcal(recipe.calories),
            icon: ChefHat,
            run: () => navigate(`/recipes?receta=${encodeURIComponent(recipe.id)}`),
          }))
      : [];

    return [
      { id: 'acciones', label: 'Acciones', items: actions },
      { id: 'secciones', label: 'Secciones', items: sections },
      { id: 'recetas', label: 'Recetas', items: recipeItems },
    ].filter((group) => group.items.length > 0);
  }, [query, recipes, user?.role, resolved, toggle, navigate, openMealForm, addWater, triggerToast]);

  const flat = groups.flatMap((group) => group.items);


  const run = (item) => {
    if (!item) return;
    onClose();
    item.run();
  };

  const onKeyDown = (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive((index) => (flat.length ? (index + 1) % flat.length : 0));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((index) => (flat.length ? (index - 1 + flat.length) % flat.length : 0));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      run(flat[active]);
    }
  };

  let position = -1;

  return createPortal(
    <div className="fixed inset-0 z-[110] flex items-start justify-center px-4 pt-[12vh]">
      <div className="absolute inset-0 animate-fundido bg-velo/45 backdrop-blur-[2px]" onClick={onClose} aria-hidden="true" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Buscar o registrar"
        className="relative flex max-h-[70vh] w-full max-w-xl animate-aparecer flex-col overflow-hidden rounded-card border border-linea bg-superficie text-tinta shadow-modal"
      >
        <div className="flex items-center gap-3 border-b border-linea px-4">
          <Search size={20} strokeWidth={1.75} className="text-tinta-3" aria-hidden="true" />
          <input
            ref={inputRef}
            autoFocus
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={flat[active] ? `${listId}-${flat[active].id}` : undefined}
            aria-autocomplete="list"
            aria-label="Busca una sección, una receta o una acción"
            placeholder="Busca una sección, una receta o una acción"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            className="h-14 flex-1 bg-transparent text-cuerpo-lg text-tinta outline-none placeholder:text-tinta-3 focus-visible:outline-none"
          />
          <kbd className="rounded-full border border-linea px-2 py-0.5 font-mono text-cifra-sm text-tinta-3">Esc</kbd>
        </div>
        <div id={listId} role="listbox" aria-label="Resultados" className="flex-1 overflow-y-auto p-2">
          {groups.length === 0 && <p className="px-3 py-8 text-center text-cuerpo-sm text-tinta-3">No encontramos nada con «{query}».</p>}
          {groups.map((group) => (
            <div key={group.id} role="group" aria-label={group.label} className="py-1">
              <p className="etiqueta px-3 py-2 text-tinta-3">{group.label}</p>
              {group.items.map((item) => {
                position += 1;
                const index = position;
                const Icon = item.icon;
                const selected = index === active;
                return (
                  <div
                    key={item.id}
                    id={`${listId}-${item.id}`}
                    role="option"
                    aria-selected={selected}
                    onMouseEnter={() => setActive(index)}
                    onClick={() => run(item)}
                    className={cn(
                      'flex h-11 cursor-pointer items-center gap-3 rounded-widget px-3 text-boton',
                      selected ? 'bg-salvia text-tinta' : 'text-tinta-2'
                    )}
                  >
                    <Icon size={18} strokeWidth={1.75} aria-hidden="true" className={cn(item.id === 'ia' && 'text-pomelo-tinta')} />
                    <span className="flex-1 truncate font-medium text-tinta">{item.label}</span>
                    {item.hint && <span className="font-mono text-cifra-sm text-tinta-3">{item.hint}</span>}
                    {selected && <CornerDownLeft size={16} strokeWidth={1.75} aria-hidden="true" className="text-tinta-3" />}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>,
    document.body
  );
}
