import { cn } from '../../utils/cn';

export function Spinner({ size = 20, label, className }) {
  return (
    <span role={label ? 'status' : undefined} className={cn('inline-flex items-center gap-2', className)}>
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className="animate-spin">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.2" strokeWidth="3" />
        <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      </svg>
      {label && <span className="sr-only">{label}</span>}
    </span>
  );
}

export function PageLoader({ label = 'Cargando…' }) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-tinta-3">
      <Spinner size={28} />
      <p className="text-cuerpo-sm" role="status">{label}</p>
    </div>
  );
}

export function Skeleton({ className }) {
  return <span aria-hidden="true" className={cn('block animate-latido rounded-icono bg-pozo', className)} />;
}

export function EmptyState({ icon: Icon, title, description, action, className }) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-3 px-6 py-10 text-center', className)}>
      {Icon && (
        <span className="flex size-12 items-center justify-center rounded-full bg-salvia text-marca" aria-hidden="true">
          <Icon size={22} strokeWidth={1.75} />
        </span>
      )}
      <div className="flex max-w-sm flex-col gap-1">
        <p className="text-titulo-3 font-semibold text-tinta">{title}</p>
        {description && <p className="text-cuerpo-sm text-tinta-2">{description}</p>}
      </div>
      {action}
    </div>
  );
}

const NOTICE_TONES = {
  info: 'bg-salvia text-tinta',
  exito: 'bg-exito-suave text-exito',
  aviso: 'bg-aviso-suave text-aviso',
  peligro: 'bg-peligro-suave text-peligro',
  ia: 'bg-pomelo-suave text-tinta',
};

/** Mensaje en línea con icono (errores de formulario, avisos, confirmaciones). */
export function Notice({ tone = 'info', icon: Icon, title, children, className, role }) {
  return (
    <div
      role={role ?? (tone === 'peligro' ? 'alert' : undefined)}
      className={cn('flex items-start gap-3 rounded-widget px-4 py-3 text-cuerpo-sm', NOTICE_TONES[tone], className)}
    >
      {Icon && <Icon size={18} strokeWidth={1.75} className="mt-0.5 shrink-0" aria-hidden="true" />}
      <div className="flex min-w-0 flex-col gap-0.5">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={cn(tone !== 'info' && tone !== 'ia' && 'text-tinta')}>{children}</div>}
      </div>
    </div>
  );
}
