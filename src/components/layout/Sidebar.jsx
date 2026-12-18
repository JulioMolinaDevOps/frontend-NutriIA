import { useMemo } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  ArrowUpRight, Check, EllipsisVertical, LogOut, Monitor, Moon, PanelLeftClose, PanelLeftOpen, Plus, Search, Sun, X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNutrition } from '../../context/NutritionContext';
import { useTheme } from '../../context/ThemeContext';
import { useRecipes } from '../../hooks/useRecipes';
import { usePopover } from '../../hooks/usePopover';
import { getMoment } from '../../utils/foods';
import { formatKcal, formatNumber } from '../../utils/format';
import { nextPlanSuggestion, planCompliance, planDayFor } from '../../utils/plan';
import { cn } from '../../utils/cn';
import { Avatar, Badge, Button, FoodIcon, IconButton } from '../ui';
import { ACCOUNT_ITEMS, NAV_GROUPS } from './navigation';
import { useShell } from './ShellContext';
import { TodayWidget } from './TodayWidget';
import { Wordmark } from './Wordmark';

const THEME_OPTIONS = [
  { value: 'light', label: 'Tema claro', icon: Sun },
  { value: 'dark', label: 'Tema oscuro', icon: Moon },
  { value: 'system', label: 'Según el sistema', icon: Monitor },
];

function objectiveSummary(targets) {
  if (targets.objective === 'maintain') return `Mantener · ${formatKcal(targets.targetCalories)}`;
  const sign = targets.adjustment > 0 ? '+' : '−';
  const weight = Number(targets.targetWeight);
  return `Meta ${formatNumber(weight, { decimals: Number.isInteger(weight) ? 0 : 1 })} kg · ${sign}${formatNumber(Math.abs(targets.adjustment))} kcal`;
}

function AccountMenu({ user, name, collapsed, onNavigate }) {
  const { logout } = useAuth();
  const { preference, setPreference } = useTheme();
  const { open, toggle, close, containerRef, triggerRef } = usePopover();
  const items = ACCOUNT_ITEMS.filter((item) => !item.admin || user?.role === 'admin');

  return (
    <div ref={containerRef} className="relative">
      {collapsed ? (
        <button
          ref={triggerRef}
          type="button"
          onClick={toggle}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label="Menú de la cuenta"
          className="rounded-full"
        >
          <Avatar name={name} tone="lima" size={40} />
        </button>
      ) : (
        <IconButton ref={triggerRef} label="Menú de la cuenta" icon={EllipsisVertical} variant="on-dark" size="sm" shape="square" onClick={toggle} aria-haspopup="menu" aria-expanded={open} />
      )}
      {open && (
        <div
          role="menu"
          aria-label="Cuenta"
          className={cn(
            'absolute bottom-full z-50 mb-2 w-56 animate-aparecer rounded-widget border border-linea bg-superficie p-1.5 text-tinta shadow-flotante',
            collapsed ? 'left-0' : 'right-0'
          )}
        >
          {items.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              role="menuitem"
              onClick={() => {
                close();
                onNavigate?.();
              }}
              className="flex h-10 items-center gap-3 rounded-icono px-3 text-boton font-medium hover:bg-superficie-2"
            >
              <item.icon size={18} strokeWidth={1.75} className="text-tinta-3" aria-hidden="true" />
              {item.label}
            </Link>
          ))}
          <div className="my-1 h-px bg-linea" aria-hidden="true" />
          <div role="group" aria-label="Tema">
            {THEME_OPTIONS.map((option) => {
              const selected = preference === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="menuitemradio"
                  aria-checked={selected}
                  onClick={() => setPreference(option.value)}
                  className="flex h-10 w-full items-center gap-3 rounded-icono px-3 text-boton font-medium hover:bg-superficie-2"
                >
                  <option.icon size={18} strokeWidth={1.75} className="text-tinta-3" aria-hidden="true" />
                  <span className="flex-1 text-left">{option.label}</span>
                  {selected && <Check size={16} strokeWidth={2.25} className="text-marca" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
          <div className="my-1 h-px bg-linea" aria-hidden="true" />
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              close();
              logout();
            }}
            className="flex h-10 w-full items-center gap-3 rounded-icono px-3 text-boton font-medium text-peligro hover:bg-peligro-suave"
          >
            <LogOut size={18} strokeWidth={1.75} aria-hidden="true" />
            Cerrar sesión
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * Barra lateral funcional: buscador, registrar comida, widget Hoy, navegación con
 * contadores, siguiente comida del plan, tema y cuenta. `collapsed` la reduce a un riel de iconos.
 */
export function Sidebar({ collapsed = false, onToggleCollapse, onNavigate, mobile = false, onClose }) {
  const { user } = useAuth();
  const { todayMeals, planData, targets, userProfile } = useNutrition();
  const displayName = userProfile?.name || user?.name;
  const { resolved, toggle } = useTheme();
  const { recipes } = useRecipes();
  const { openMealForm, openCommandPalette } = useShell();

  const counters = useMemo(() => {
    const compliance = planCompliance(planData, planDayFor(), todayMeals);
    return {
      meals: todayMeals.length > 0 ? String(todayMeals.length) : null,
      plan: compliance.total > 0 ? `${compliance.done}/${compliance.total}` : null,
      recipes: recipes.length > 0 ? String(recipes.length) : null,
    };
  }, [planData, todayMeals, recipes.length]);

  const suggestion = useMemo(() => nextPlanSuggestion(planData, todayMeals), [planData, todayMeals]);
  const compact = collapsed && !mobile;

  const runAndClose = (fn) => () => {
    onNavigate?.();
    fn();
  };

  return (
    <aside
      data-superficie="bosque"
      aria-label="Barra lateral"
      className={cn(
        'relative flex h-full flex-col overflow-hidden bg-bosque text-sobre-bosque transition-[width] duration-200 ease-nutria',
        compact ? 'w-[76px]' : 'w-[280px]'
      )}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -left-32 size-[440px] rounded-full bg-[radial-gradient(closest-side,rgb(var(--lima)/0.16),transparent)]"
      />

      <div className={cn('relative flex flex-col gap-2.5 px-4 pt-4', compact && 'items-center px-3')}>
        <div className={cn('flex items-center justify-between', compact ? 'w-full flex-col gap-3' : 'pl-2')}>
          <Wordmark to="/dashboard" compact={compact} onClick={onNavigate} />
          {mobile ? (
            <IconButton label="Cerrar menú" icon={X} variant="on-dark" onClick={onClose} />
          ) : (
            <IconButton
              label={collapsed ? 'Expandir barra lateral' : 'Contraer barra lateral'}
              icon={collapsed ? PanelLeftOpen : PanelLeftClose}
              variant="on-dark"
              shape="square"
              onClick={onToggleCollapse}
            />
          )}
        </div>

        {compact ? (
          <>
            <IconButton label="Buscar o registrar (Ctrl K)" icon={Search} variant="on-dark" onClick={openCommandPalette} />
            <button
              type="button"
              onClick={() => openMealForm()}
              aria-label="Registrar comida"
              title="Registrar comida"
              className="flex size-11 items-center justify-center rounded-full bg-lima text-sobre-lima hover:bg-lima-hover"
            >
              <Plus size={20} strokeWidth={2.25} aria-hidden="true" />
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={runAndClose(openCommandPalette)}
              className="flex h-10 items-center gap-2.5 rounded-full border border-bosque-3 bg-bosque-2 pl-3.5 pr-1.5 text-boton text-sobre-bosque-2 transition-colors hover:border-sobre-bosque-2/50"
            >
              <Search size={17} strokeWidth={1.75} aria-hidden="true" />
              <span className="flex-1 text-left font-normal">Buscar o registrar…</span>
              {!mobile && <kbd className="rounded-full border border-bosque-3 bg-bosque px-2 py-0.5 font-mono text-cifra-sm">Ctrl K</kbd>}
            </button>
            <Button variant="accent" icon={Plus} block onClick={runAndClose(() => openMealForm())}>
              Registrar comida
            </Button>
          </>
        )}
      </div>

      <div className={cn('relative mt-3 flex flex-1 flex-col gap-4 overflow-y-auto px-4 pb-3', compact && 'items-center px-3')}>
        <TodayWidget collapsed={compact} />

        <nav aria-label="Principal" className={cn('flex flex-col gap-3', compact && 'items-center')}>
          {NAV_GROUPS.map((group) => (
            <div key={group.id} className={cn('flex flex-col gap-0.5', compact && 'items-center')}>
              {compact ? (
                <span className="mx-auto mb-1 h-px w-6 bg-bosque-3" aria-hidden="true" />
              ) : (
                <p className="etiqueta mb-1 px-3 text-sobre-bosque-2">{group.label}</p>
              )}
              {group.items.map((item) => {
                const Icon = item.icon;
                const counter = item.counter ? counters[item.counter] : null;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={onNavigate}
                    title={compact ? item.label : undefined}
                    aria-label={compact ? item.label : undefined}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-3 rounded-full text-boton transition-colors duration-150',
                        mobile ? 'h-11' : 'h-9',
                        compact ? 'w-10 justify-center' : 'px-3',
                        isActive ? 'bg-sobre-bosque font-semibold text-bosque' : 'font-medium text-sobre-bosque hover:bg-bosque-2'
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon
                          size={20}
                          strokeWidth={1.75}
                          aria-hidden="true"
                          className={cn('shrink-0', !isActive && (item.ai ? 'text-pomelo-viva' : 'text-sobre-bosque-2'))}
                        />
                        {!compact && <span className="flex-1 truncate">{item.label}</span>}
                        {!compact && item.ai && <Badge tone="ia">IA</Badge>}
                        {!compact && counter && (
                          <Badge tone={isActive ? 'marca' : 'on-dark'} mono>
                            {counter}
                          </Badge>
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>

        {!compact && suggestion && (
          <Link
            to="/plans"
            onClick={onNavigate}
            className={cn(
              'group items-center gap-3 rounded-widget bg-bosque-2 p-2.5 transition-colors hover:bg-bosque-3/60',
              mobile ? 'flex' : 'hidden [@media(min-height:860px)]:flex'
            )}
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-icono bg-bosque-3 text-lima" aria-hidden="true">
              <FoodIcon name={suggestion.name} size={20} />
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-cifra-sm font-semibold text-pomelo-viva">{getMoment(suggestion.moment).label} · plan IA</span>
              <span className="truncate text-boton font-semibold">{suggestion.name}</span>
              <span className="font-mono text-cifra-sm text-sobre-bosque-2">{formatKcal(suggestion.calories)}</span>
            </span>
            <ArrowUpRight size={18} strokeWidth={2} aria-hidden="true" className="shrink-0 text-sobre-bosque-2 transition-colors group-hover:text-lima" />
          </Link>
        )}
      </div>

      <div className={cn('relative flex flex-col gap-3 border-t border-bosque-2 px-4 py-3', compact && 'items-center px-3')}>
        {compact && (
          <IconButton
            label={resolved === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
            icon={resolved === 'dark' ? Sun : Moon}
            variant="on-dark"
            onClick={toggle}
          />
        )}

        {compact ? (
          <AccountMenu user={user} name={displayName} collapsed onNavigate={onNavigate} />
        ) : (
          <div className="flex items-center gap-3 rounded-widget border border-bosque-3 p-2.5">
            <Avatar name={displayName} tone="lima" size={38} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-boton font-semibold">{displayName || 'Tu cuenta'}</p>
              <p className="truncate text-cifra-sm text-sobre-bosque-2">{objectiveSummary(targets)}</p>
            </div>
            <AccountMenu user={user} name={displayName} onNavigate={onNavigate} />
          </div>
        )}
      </div>
    </aside>
  );
}
