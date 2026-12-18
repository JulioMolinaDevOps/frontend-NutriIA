import { cn } from '../../utils/cn';

/** Cabecera de página: un único titulo-1 por vista, descripción y acciones. */
export function PageHeader({ title, description, actions, eyebrow, className }) {
  return (
    <header className={cn('flex flex-wrap items-end justify-between gap-4', className)}>
      <div className="flex min-w-0 max-w-2xl flex-col gap-1.5">
        {eyebrow && <p className="etiqueta text-tinta-3">{eyebrow}</p>}
        <h1 className="font-display text-titulo-1 font-medium text-tinta">{title}</h1>
        {description && <p className="text-cuerpo text-tinta-2">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}
