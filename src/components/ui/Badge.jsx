import { X } from 'lucide-react';
import { cn } from '../../utils/cn';

const BADGE_TONES = {
  neutral: 'bg-pozo text-tinta-2',
  marca: 'bg-salvia text-marca',
  ia: 'bg-pomelo text-sobre-pomelo',
  'ia-suave': 'bg-pomelo-suave text-pomelo-tinta',
  lima: 'bg-lima text-sobre-lima',
  exito: 'bg-exito-suave text-exito',
  aviso: 'bg-aviso-suave text-aviso',
  peligro: 'bg-peligro-suave text-peligro',
  'on-dark': 'bg-bosque-3 text-sobre-bosque',
};

/** Insignia corta de estado o conteo. */
export function Badge({ tone = 'neutral', icon: Icon, mono = false, className, children }) {
  return (
    <span
      className={cn(
        'inline-flex h-6 shrink-0 items-center gap-1 rounded-full px-2.5 text-cifra-sm font-semibold',
        mono && 'font-mono',
        BADGE_TONES[tone],
        className
      )}
    >
      {Icon && <Icon size={12} strokeWidth={2} aria-hidden="true" />}
      {children}
    </span>
  );
}

const CHIP_TONES = {
  neutral: 'border border-linea bg-superficie text-tinta',
  marca: 'bg-salvia text-marca',
  peligro: 'bg-peligro-suave text-peligro',
  aviso: 'bg-aviso-suave text-aviso',
  tachado: 'bg-pozo text-tinta-2 line-through',
};

/**
 * Chip. Con `onClick` se comporta como interruptor (`selected`); con `onRemove`
 * muestra un botón para quitarlo.
 */
export function Chip({ tone = 'neutral', selected, onClick, onRemove, removeLabel, className, children }) {
  const base = 'inline-flex min-h-8 items-center gap-1.5 rounded-full px-3 text-cuerpo-sm font-semibold transition-colors duration-150';

  if (onClick) {
    return (
      <button
        type="button"
        aria-pressed={!!selected}
        onClick={onClick}
        className={cn(
          base,
          selected
            ? 'bg-primario text-sobre-primario'
            : 'border border-linea bg-superficie text-tinta-2 hover:border-linea-fuerte hover:text-tinta',
          className
        )}
      >
        {children}
      </button>
    );
  }

  return (
    <span className={cn(base, CHIP_TONES[tone], onRemove && 'pr-1', className)}>
      {children}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={removeLabel ?? `Quitar ${children}`}
          className="inline-flex size-6 items-center justify-center rounded-full hover:bg-tinta/10"
        >
          <X size={14} strokeWidth={2} aria-hidden="true" />
        </button>
      )}
    </span>
  );
}

const DOT_COLORS = {
  proteina: 'bg-proteina',
  carbohidratos: 'bg-carbohidratos',
  grasas: 'bg-grasas',
  agua: 'bg-agua',
  energia: 'bg-marca',
  'proteina-viva': 'bg-proteina-viva',
  'carbohidratos-viva': 'bg-carbohidratos-viva',
  'grasas-viva': 'bg-grasas-viva',
  'agua-viva': 'bg-agua-viva',
};

/** Marcador de macro: cuadrado de 8 px que siempre va junto a su letra o nombre. */
export function MacroDot({ macro, className }) {
  return <span aria-hidden="true" className={cn('inline-block size-2 shrink-0 rounded-[2px]', DOT_COLORS[macro], className)} />;
}
