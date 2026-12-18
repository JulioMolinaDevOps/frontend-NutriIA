import { forwardRef } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../../utils/cn';

const controlBase =
  'w-full rounded-input border bg-superficie text-cuerpo text-tinta transition-colors duration-150 ' +
  'focus:border-primario focus:outline-none focus:ring-1 focus:ring-primario focus-visible:outline-none ' +
  'disabled:cursor-not-allowed disabled:opacity-60';

const describedBy = (id, hint, error) =>
  [hint && !error && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;

function FieldShell({ id, label, required, hint, error, className, labelClassName, children, labelAction }) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {(label || labelAction) && (
        <div className="flex items-baseline justify-between gap-3">
          {label && (
            <label htmlFor={id} className={cn('text-boton font-semibold text-tinta', labelClassName)}>
              {label}
              {required && (
                <span className="text-peligro" aria-hidden="true">
                  {' '}*
                </span>
              )}
            </label>
          )}
          {labelAction}
        </div>
      )}
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-cuerpo-sm text-tinta-3">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-cuerpo-sm font-medium text-peligro">
          {error}
        </p>
      )}
    </div>
  );
}

/** Campo de texto con etiqueta, ayuda, error, icono a la izquierda y unidad a la derecha. */
export const Input = forwardRef(function Input(
  { id, label, hint, error, unit, icon: Icon, trailing, className, inputClassName, labelClassName, labelAction, required, type = 'text', ...props },
  ref
) {
  return (
    <FieldShell id={id} label={label} required={required} hint={hint} error={error} className={className} labelClassName={labelClassName} labelAction={labelAction}>
      <div className="relative">
        {Icon && (
          <Icon size={18} strokeWidth={1.75} aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-tinta-3" />
        )}
        <input
          ref={ref}
          id={id}
          type={type}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, hint, error)}
          className={cn(
            controlBase,
            'h-11 px-3.5',
            error ? 'border-peligro' : 'border-linea-fuerte',
            Icon && 'pl-10',
            unit && 'pr-14',
            trailing && 'pr-12',
            type === 'number' && 'font-mono',
            inputClassName
          )}
          {...props}
        />
        {unit && (
          <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 font-mono text-cifra-sm text-tinta-3">
            {unit}
          </span>
        )}
        {trailing && <div className="absolute right-1 top-1/2 -translate-y-1/2">{trailing}</div>}
      </div>
    </FieldShell>
  );
});

export const Select = forwardRef(function Select(
  { id, label, hint, error, className, selectClassName, required, children, ...props },
  ref
) {
  return (
    <FieldShell id={id} label={label} required={required} hint={hint} error={error} className={className}>
      <div className="relative">
        <select
          ref={ref}
          id={id}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, hint, error)}
          className={cn(controlBase, 'h-11 appearance-none pl-3.5 pr-10', error ? 'border-peligro' : 'border-linea-fuerte', selectClassName)}
          {...props}
        >
          {children}
        </select>
        <ChevronDown size={18} strokeWidth={1.75} aria-hidden="true" className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-tinta-3" />
      </div>
    </FieldShell>
  );
});

export const Textarea = forwardRef(function Textarea(
  { id, label, hint, error, className, textareaClassName, required, rows = 4, ...props },
  ref
) {
  return (
    <FieldShell id={id} label={label} required={required} hint={hint} error={error} className={className}>
      <textarea
        ref={ref}
        id={id}
        rows={rows}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        className={cn(controlBase, 'min-h-[6rem] resize-y px-3.5 py-2.5 leading-6', error ? 'border-peligro' : 'border-linea-fuerte', textareaClassName)}
        {...props}
      />
    </FieldShell>
  );
});

/** Interruptor accesible (role="switch"). */
export function Switch({ checked, onChange, label, tone = 'light', className, disabled }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={!!checked}
      aria-label={typeof label === 'string' ? label : undefined}
      disabled={disabled}
      onClick={() => onChange?.(!checked)}
      className={cn('inline-flex items-center gap-2.5 text-boton disabled:opacity-45', className)}
    >
      <span
        aria-hidden="true"
        className={cn(
          'flex h-6 w-10 items-center rounded-full p-[3px] transition-colors duration-150',
          checked ? 'bg-primario' : tone === 'dark' ? 'bg-bosque-3' : 'bg-linea-fuerte/60'
        )}
      >
        <span
          className={cn(
            'size-[18px] rounded-full bg-superficie shadow-sm transition-transform duration-150 ease-nutria',
            checked && 'translate-x-4'
          )}
        />
      </span>
      {label && <span className="font-medium">{label}</span>}
    </button>
  );
}
