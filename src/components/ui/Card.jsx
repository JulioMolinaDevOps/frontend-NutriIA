import { cn } from '../../utils/cn';

const TONES = {
  superficie: 'border border-linea bg-superficie text-tinta',
  salvia: 'bg-salvia text-tinta',
  lima: 'bg-lima text-sobre-lima',
  bosque: 'bg-bosque text-sobre-bosque',
  pomelo: 'bg-pomelo-suave text-tinta',
  crema: 'bg-superficie-2 text-tinta',
};

const PADDINGS = { none: '', sm: 'p-4', md: 'p-6', lg: 'p-8' };

/** Tarjeta plana: el color separa, no la sombra. */
export function Card({ as: Component = 'section', tone = 'superficie', padding = 'md', className, children, ...props }) {
  return (
    <Component className={cn('rounded-card', TONES[tone], PADDINGS[padding], className)} {...props}>
      {children}
    </Component>
  );
}

/** Cabecera de tarjeta: título, descripción opcional y acción a la derecha. */
export function CardHeader({ id, title, titleAs: Title = 'h2', description, meta, action, className }) {
  return (
    <div className={cn('flex items-start justify-between gap-3', className)}>
      <div className="flex min-w-0 flex-col gap-0.5">
        <Title id={id} className="text-titulo-3 font-semibold">
          {title}
        </Title>
        {description && <p className="text-cuerpo-sm text-tinta-2">{description}</p>}
      </div>
      {(meta || action) && (
        <div className="flex shrink-0 items-center gap-2">
          {meta && <span className="font-mono text-cifra-sm text-tinta-3">{meta}</span>}
          {action}
        </div>
      )}
    </div>
  );
}

/** Rótulo en mayúsculas (etiqueta). Como máximo uno por bloque. */
export function Eyebrow({ as: Component = 'p', className, children }) {
  return <Component className={cn('etiqueta text-tinta-3', className)}>{children}</Component>;
}
