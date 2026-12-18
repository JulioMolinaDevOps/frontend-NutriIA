import { cn } from '../../utils/cn';

const BAR_TONES = {
  marca: 'bg-primario',
  proteina: 'bg-proteina',
  carbohidratos: 'bg-carbohidratos',
  grasas: 'bg-grasas',
  agua: 'bg-agua',
  lima: 'bg-lima',
  'proteina-viva': 'bg-proteina-viva',
  'carbohidratos-viva': 'bg-carbohidratos-viva',
  'grasas-viva': 'bg-grasas-viva',
  'agua-viva': 'bg-agua-viva',
  'sobre-lima': 'bg-sobre-lima',
};

const BAR_TRACKS = { pozo: 'bg-pozo', bosque: 'bg-bosque', lima: 'bg-sobre-lima/15' };

const BAR_SIZES = { xs: 'h-1', sm: 'h-1.5', md: 'h-2', lg: 'h-2.5' };

/** Barra de progreso. Si el valor supera la meta, se pinta en peligro. */
export function ProgressBar({ value = 0, max = 100, tone = 'marca', size = 'md', label, track = 'pozo', overTone = 'peligro', className }) {
  const ratio = max > 0 ? value / max : 0;
  const over = ratio > 1;
  return (
    <span
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={Math.round(max)}
      aria-valuenow={Math.round(value)}
      className={cn('block w-full overflow-hidden rounded-full', BAR_SIZES[size], BAR_TRACKS[track] ?? BAR_TRACKS.pozo, className)}
    >
      <span
        className={cn(
          'block h-full rounded-full transition-[width] duration-500 ease-nutria',
          over ? (overTone === 'viva' ? 'bg-peligro-viva' : 'bg-peligro') : BAR_TONES[tone]
        )}
        style={{ width: `${Math.min(Math.max(ratio, 0), 1) * 100}%` }}
      />
    </span>
  );
}

/** Anillo de progreso compacto (widget Hoy). */
export function Ring({ value = 0, max = 100, size = 56, stroke = 7, trackClassName = 'stroke-pozo', progressClassName = 'stroke-primario', label }) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const ratio = max > 0 ? Math.min(Math.max(value / max, 0), 1) : 0;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <circle cx={size / 2} cy={size / 2} r={radius} fill="none" strokeWidth={stroke} className={trackClassName} />
      {ratio > 0 && (
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${(circumference * ratio).toFixed(2)} ${circumference.toFixed(2)}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          className={cn(progressClassName, 'transition-[stroke-dasharray] duration-700 ease-nutria')}
        />
      )}
    </svg>
  );
}

const CENTER = 120;
const ARC_RADIUS = 92;
const SWEEP = 270;
const START = -135;
const TICKS = Array.from({ length: 21 }, (_, index) => ({ index, angle: START + index * (SWEEP / 20), major: index % 5 === 0 }));

const polar = (degrees, radius = ARC_RADIUS) => {
  const radians = (degrees * Math.PI) / 180;
  return [CENTER + radius * Math.sin(radians), CENTER - radius * Math.cos(radians)];
};

const arcPath = (from, to, radius = ARC_RADIUS) => {
  const [x1, y1] = polar(from, radius);
  const [x2, y2] = polar(to, radius);
  const large = to - from > 180 ? 1 : 0;
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${radius} ${radius} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
};

/**
 * Dial de instrumento de 270° con una marca cada 5 % de la meta (mayor cada 25 %).
 * `tone="dark"` para usarlo sobre bosque (arco lima). El contenido central va en children.
 */
export function Dial({ value = 0, max = 100, size = 240, tone = 'light', label, children, className }) {
  const ratio = max > 0 ? value / max : 0;
  const over = ratio > 1;
  const end = START + Math.min(Math.max(ratio, 0), 1) * SWEEP;
  const dark = tone === 'dark';

  return (
    <div className={cn('relative mx-auto', className)} style={{ width: size, height: size * 0.86 }}>
      <svg width={size} height={size} viewBox="0 0 240 240" role="img" aria-label={label} className="absolute inset-x-0 top-0">
        {TICKS.map((tick) => (
          <rect
            key={tick.index}
            x={tick.major ? 118 : 118.5}
            y={2}
            width={tick.major ? 4 : 3}
            height={tick.major ? 14 : 8}
            rx={1}
            transform={`rotate(${tick.angle} ${CENTER} ${CENTER})`}
            className={tick.major ? (dark ? 'fill-sobre-bosque-2' : 'fill-linea-fuerte') : dark ? 'fill-bosque-3' : 'fill-linea'}
          />
        ))}
        <path d={arcPath(START, START + SWEEP)} fill="none" strokeWidth={12} strokeLinecap="round" className={dark ? 'stroke-bosque' : 'stroke-pozo'} style={dark ? { filter: 'brightness(0.78)' } : undefined} />
        {ratio > 0 && (
          <path
            d={arcPath(START, end)}
            fill="none"
            strokeWidth={12}
            strokeLinecap="round"
            className={cn(over ? (dark ? 'stroke-peligro-viva' : 'stroke-peligro') : dark ? 'stroke-lima' : 'stroke-primario', 'transition-all duration-700 ease-nutria')}
          />
        )}
      </svg>
      <div className="absolute inset-x-0 flex flex-col items-center text-center" style={{ top: size * 0.32 }}>
        {children}
      </div>
    </div>
  );
}

/**
 * Rango de referencia tipo informe de laboratorio: zona saludable sombreada y marcador del valor actual.
 */
export function RangeBar({ value, min, max, low, high, label, valueText, format = (n) => n, className }) {
  const span = max - min || 1;
  const pct = (n) => Math.min(Math.max(((n - min) / span) * 100, 0), 100);
  const hasValue = Number.isFinite(value);
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <div
        role="img"
        aria-label={`${label}: ${valueText ?? format(value)}. Rango de referencia de ${format(low)} a ${format(high)}.`}
        className="relative h-2 rounded-full bg-pozo"
      >
        <span
          className="absolute inset-y-0 border-x-2 border-exito bg-exito-suave"
          style={{ left: `${pct(low)}%`, width: `${pct(high) - pct(low)}%` }}
        />
        {hasValue && (
          <span className="absolute -top-1 h-4 w-[3px] -translate-x-1/2 rounded-full bg-tinta" style={{ left: `${pct(value)}%` }} />
        )}
      </div>
      <div className="relative h-4 font-mono text-cifra-sm text-tinta-3" aria-hidden="true">
        <span className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: `${pct(low)}%` }}>
          {format(low)}
        </span>
        <span className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: `${pct(high)}%` }}>
          {format(high)}
        </span>
      </div>
    </div>
  );
}
