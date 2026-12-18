import { forwardRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '../../utils/cn';
import { Spinner } from './Feedback';

const VARIANTS = {
  primary: 'bg-primario text-sobre-primario hover:bg-primario-hover',
  accent: 'bg-lima text-sobre-lima hover:bg-lima-hover',
  bosque: 'bg-bosque text-sobre-bosque hover:bg-bosque-2',
  secondary: 'border border-linea bg-superficie text-tinta hover:bg-superficie-2',
  ghost: 'text-tinta-2 hover:bg-pozo hover:text-tinta',
  link: 'px-0 text-marca underline-offset-4 hover:underline',
  danger: 'bg-peligro text-sobre-peligro hover:bg-peligro/90',
  'danger-ghost': 'text-peligro hover:bg-peligro-suave',
  ai: 'bg-pomelo-suave text-pomelo-tinta hover:bg-pomelo-suave/70',
  'ai-solid': 'bg-pomelo text-sobre-pomelo hover:bg-pomelo/90',
  'on-dark': 'border border-sobre-bosque-2/70 text-sobre-bosque hover:bg-bosque-2',
  dashed: 'border-[1.5px] border-dashed border-marca text-marca hover:bg-salvia/60',
};

const SIZES = {
  sm: 'h-9 gap-1.5 px-3.5 text-boton',
  md: 'h-10 gap-2 px-4 text-boton',
  lg: 'h-12 gap-2 px-6 text-[15px] leading-5',
};

const ICON_SIZES = { sm: 16, md: 18, lg: 18 };

/**
 * Botón de NutrAI. Píldora por defecto; `as` permite renderizarlo como Link o <a>.
 * Un solo `primary` o `accent` por vista.
 */
export const Button = forwardRef(function Button(
  { as, to, variant = 'primary', size = 'md', icon: Icon, iconRight: IconRight, loading = false, block = false, className, children, disabled, type, ...props },
  ref
) {
  const Component = as ?? (to ? Link : 'button');
  const isNativeButton = Component === 'button';
  const iconSize = ICON_SIZES[size];

  return (
    <Component
      ref={ref}
      to={to}
      type={isNativeButton ? type || 'button' : undefined}
      disabled={isNativeButton ? disabled || loading : undefined}
      aria-disabled={!isNativeButton && disabled ? true : undefined}
      aria-busy={loading || undefined}
      className={cn(
        'inline-flex select-none items-center justify-center whitespace-nowrap rounded-full font-semibold transition-colors duration-150 ease-nutria disabled:cursor-not-allowed disabled:opacity-45',
        VARIANTS[variant],
        variant !== 'link' && SIZES[size],
        variant === 'link' && 'gap-1.5 text-boton',
        block && 'w-full',
        className
      )}
      {...props}
    >
      {loading ? <Spinner size={iconSize} /> : Icon ? <Icon size={iconSize} strokeWidth={2} aria-hidden="true" /> : null}
      {children}
      {IconRight && !loading && <IconRight size={iconSize - 2} strokeWidth={2} aria-hidden="true" />}
    </Component>
  );
});

const ICON_BUTTON_VARIANTS = {
  ghost: 'text-tinta-2 hover:bg-pozo hover:text-tinta',
  outline: 'border border-linea bg-superficie text-tinta-2 hover:bg-superficie-2 hover:text-tinta',
  'on-dark': 'text-sobre-bosque-2 hover:bg-bosque-2 hover:text-sobre-bosque',
  danger: 'text-tinta-2 hover:bg-peligro-suave hover:text-peligro',
  solid: 'bg-primario text-sobre-primario hover:bg-primario-hover',
};

const ICON_BUTTON_SIZES = { sm: 'size-8', md: 'size-10', lg: 'size-11' };

/** Botón solo con icono: `label` es obligatorio y se usa como nombre accesible. */
export const IconButton = forwardRef(function IconButton(
  { label, icon: Icon, variant = 'ghost', size = 'md', shape = 'round', iconSize, className, children, type = 'button', ...props },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center transition-colors duration-150 ease-nutria disabled:cursor-not-allowed disabled:opacity-45',
        shape === 'round' ? 'rounded-full' : 'rounded-icono',
        ICON_BUTTON_VARIANTS[variant],
        ICON_BUTTON_SIZES[size],
        className
      )}
      {...props}
    >
      {Icon && <Icon size={iconSize ?? (size === 'sm' ? 16 : 20)} strokeWidth={1.75} aria-hidden="true" />}
      {children}
    </button>
  );
});

/** Botón cuadrado con flecha ↗ para entrar al detalle de una tarjeta. */
export function ArrowButton({ label, to, onClick, tone = 'salvia', className }) {
  const classes = cn(
    'inline-flex size-8 shrink-0 items-center justify-center rounded-icono transition-colors duration-150',
    tone === 'bosque' ? 'bg-bosque-3 text-sobre-bosque hover:bg-bosque-2' : 'bg-salvia text-marca hover:bg-linea',
    className
  );
  const icon = <ArrowUpRight size={16} strokeWidth={2} aria-hidden="true" />;
  if (to) {
    return (
      <Link to={to} aria-label={label} title={label} className={classes}>
        {icon}
      </Link>
    );
  }
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label} className={classes}>
      {icon}
    </button>
  );
}
