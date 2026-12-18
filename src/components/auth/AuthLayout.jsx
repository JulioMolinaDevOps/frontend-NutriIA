import { Link } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { Dial } from '../ui';
import { Wordmark } from '../layout/Wordmark';
import { cn } from '../../utils/cn';

function DefaultAside() {
  return (
    <>
      <div className="relative flex max-w-md flex-col gap-4">
        <p className="font-display text-[34px] font-medium leading-[40px] tracking-[-0.025em] xl:text-display">Tu nutrición, medida con precisión.</p>
        <p className="text-cuerpo-lg text-sobre-bosque-2">Retoma tu diario donde lo dejaste: tu etiqueta del día y tu plan te están esperando.</p>
      </div>
      <div className="pointer-events-none relative hidden w-[340px] [@media(min-height:760px)]:xl:block" aria-hidden="true">
        <Dial value={74} max={100} size={340} tone="dark">
          <p className="font-mono text-cifra-xl">
            74<span className="text-[22px]"> %</span>
          </p>
          <p className="font-mono text-cifra-sm text-sobre-bosque-2">de tu meta de hoy</p>
        </Dial>
      </div>
    </>
  );
}

/**
 * Pantallas de acceso: panel de marca en bosque y formulario a la derecha.
 * `aside` reemplaza el contenido del panel (por ejemplo, los pasos del registro).
 */
export function AuthLayout({ title, description, children, aside, backTo = '/', backLabel = 'Volver al inicio', wide = false }) {
  return (
    <div className="flex min-h-screen flex-col bg-superficie text-tinta lg:flex-row">
      <section
        data-superficie="bosque"
        aria-label="NutrAI"
        className={cn(
          'relative flex flex-col justify-between gap-10 overflow-hidden bg-bosque px-6 py-8 text-sobre-bosque sm:px-10 lg:py-12',
          wide ? 'lg:w-[380px] lg:shrink-0 xl:w-[420px]' : 'lg:flex-1'
        )}
      >
        <span aria-hidden="true" className="pointer-events-none absolute -bottom-40 -left-32 size-[520px] rounded-full bg-[radial-gradient(closest-side,rgb(var(--lima)/0.14),transparent)]" />
        <Wordmark to="/" className="relative text-sobre-bosque" />
        <div className="relative hidden flex-1 flex-col justify-center gap-6 lg:flex">{aside ?? <DefaultAside />}</div>
        <p className="relative hidden text-cuerpo-sm text-sobre-bosque-2 lg:block">Proyecto académico · 2026</p>
      </section>

      <main className="flex flex-1 flex-col px-6 py-8 sm:px-10 lg:py-12">
        <Link to={backTo} className="inline-flex w-fit items-center gap-2 rounded-full text-boton font-semibold text-tinta-2 hover:text-tinta">
          <ArrowLeft size={18} strokeWidth={1.75} aria-hidden="true" />
          {backLabel}
        </Link>
        <div className="flex flex-1 items-center justify-center py-10">
          <div className={cn('flex w-full flex-col gap-7', wide ? 'max-w-3xl' : 'max-w-[400px]')}>
            <div className="flex flex-col gap-2">
              <h1 className="font-display text-titulo-1 font-medium">{title}</h1>
              {description && <p className="text-tinta-2">{description}</p>}
            </div>
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}

/** Interruptor de visibilidad de contraseña para el campo de clave. */
export function PasswordToggle({ visible, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
      className="flex size-9 items-center justify-center rounded-full text-tinta-3 hover:bg-pozo hover:text-tinta"
    >
      {visible ? <EyeOff size={18} strokeWidth={1.75} aria-hidden="true" /> : <Eye size={18} strokeWidth={1.75} aria-hidden="true" />}
    </button>
  );
}
