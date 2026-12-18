import { useRef } from 'react';
import { cn } from '../../utils/cn';

const moveFocus = (event, refs, index, count, onSelect) => {
  const keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
  let next = null;
  if (event.key in keys) next = (index + keys[event.key] + count) % count;
  if (event.key === 'Home') next = 0;
  if (event.key === 'End') next = count - 1;
  if (next === null) return;
  event.preventDefault();
  refs.current[next]?.focus();
  onSelect(next);
};

/**
 * Control segmentado (grupo de radio). Las flechas mueven la selección.
 * tone: 'light' sobre superficies claras, 'dark' dentro de bosque.
 */
export function SegmentedControl({ label, options, value, onChange, size = 'md', tone = 'light', className, block = true }) {
  const refs = useRef([]);
  const selectedIndex = Math.max(0, options.findIndex((option) => option.value === value));

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn(
        'grid gap-1 rounded-full p-1',
        tone === 'dark' ? 'bg-bosque-2' : 'bg-pozo',
        block ? 'w-full' : 'w-fit',
        className
      )}
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {options.map((option, index) => {
        const selected = option.value === value;
        const Icon = option.icon;
        return (
          <button
            key={option.value}
            ref={(node) => {
              refs.current[index] = node;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={index === selectedIndex ? 0 : -1}
            onClick={() => onChange(option.value)}
            onKeyDown={(event) => moveFocus(event, refs, index, options.length, (next) => onChange(options[next].value))}
            className={cn(
              'inline-flex items-center justify-center gap-1.5 rounded-full px-3 font-medium transition-colors duration-150',
              size === 'sm' ? 'h-8 text-cifra-sm' : 'h-10 text-boton',
              selected
                ? tone === 'dark'
                  ? 'bg-sobre-bosque font-semibold text-bosque'
                  : 'bg-superficie font-semibold text-tinta shadow-[0_1px_2px_rgb(var(--tinta)/0.08)]'
                : tone === 'dark'
                  ? 'text-sobre-bosque-2 hover:text-sobre-bosque'
                  : 'text-tinta-2 hover:text-tinta'
            )}
          >
            {Icon && <Icon size={16} strokeWidth={1.75} className="shrink-0" aria-hidden="true" />}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

/** Pestañas con navegación por flechas (role="tablist"). */
export function TabList({ label, tabs, value, onChange, className, idPrefix = 'tab' }) {
  const refs = useRef([]);
  const selectedIndex = Math.max(0, tabs.findIndex((tab) => tab.id === value));

  return (
    <div role="tablist" aria-label={label} className={cn('flex gap-1 overflow-x-auto rounded-card border border-linea bg-superficie p-1', className)}>
      {tabs.map((tab, index) => {
        const selected = tab.id === value;
        return (
          <button
            key={tab.id}
            ref={(node) => {
              refs.current[index] = node;
            }}
            id={`${idPrefix}-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-controls={`${idPrefix}-panel`}
            tabIndex={index === selectedIndex ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(event) => moveFocus(event, refs, index, tabs.length, (next) => onChange(tabs[next].id))}
            className={cn(
              'flex min-w-[88px] flex-1 flex-col items-center justify-center rounded-widget px-2 py-2 transition-colors duration-150',
              selected ? 'bg-primario text-sobre-primario' : 'text-tinta hover:bg-superficie-2'
            )}
          >
            <span className="text-boton font-semibold">{tab.label}</span>
            {tab.meta && (
              <span className={cn('font-mono text-cifra-sm', selected ? 'text-sobre-primario/80' : 'text-tinta-3')}>{tab.meta}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
