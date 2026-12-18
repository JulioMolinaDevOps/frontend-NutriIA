import { ArrowUpRight, Plus } from 'lucide-react';
import { Button, Dial } from '../../../components/ui';
import { MOMENTS } from '../../../utils/foods';
import { capitalize, formatDayLabel, formatKcal, formatNumber } from '../../../utils/format';
import { GLASS_ML } from '../../../utils/nutrition-math';

const NUMBER = 'font-mono text-[28px] leading-9 tracking-[-0.03em] sm:text-[40px] sm:leading-[44px]';

/** Franja principal en bosque: saludo, cifras del día y dial de energía. */
export function HeroBand({ name, greeting, totals, targets, waterMl, percent, nextMoment, onRegister }) {
  const remaining = targets.targetCalories - totals.calories;
  const over = remaining < 0;
  const glasses = Math.floor(waterMl / GLASS_ML);
  const sentence = over
    ? `Superaste tu meta de energía en ${formatKcal(-remaining)}. Prioriza agua y verduras el resto del día.`
    : totals.calories === 0
      ? 'Aún no registras comidas hoy. Empieza por la primera del día.'
      : `Llevas el ${percent} % de tu energía del día. Te quedan ${formatKcal(remaining)}.`;

  return (
    <section
      aria-labelledby="saludo"
      data-superficie="bosque"
      className="relative flex flex-wrap items-center gap-8 overflow-hidden rounded-band bg-bosque px-6 py-8 text-sobre-bosque sm:px-9"
    >
      <span aria-hidden="true" className="pointer-events-none absolute -right-36 -top-44 size-[560px] rounded-full bg-[radial-gradient(closest-side,rgb(var(--agua-viva)/0.18),transparent)]" />
      <span aria-hidden="true" className="pointer-events-none absolute -bottom-64 right-32 size-[520px] rounded-full bg-[radial-gradient(closest-side,rgb(var(--lima)/0.14),transparent)]" />

      <div className="relative flex min-w-0 flex-[1_1_440px] flex-col gap-4">
        <p className="etiqueta text-sobre-bosque-2">{capitalize(formatDayLabel(new Date()))}</p>
        <h1 id="saludo" className="font-display text-[34px] font-medium leading-[40px] tracking-[-0.025em] sm:text-display">
          {greeting}, {name}
        </h1>
        <p className="max-w-[34em] text-cuerpo-lg text-sobre-bosque-2">{sentence}</p>

        <dl className="mt-1 grid grid-cols-3 sm:flex sm:flex-wrap sm:gap-y-4">
          <div className="flex flex-col-reverse border-r border-bosque-3 pr-3 sm:pr-8">
            <dt className="text-cuerpo-sm text-sobre-bosque-2">kcal consumidas</dt>
            <dd className={NUMBER}>{formatNumber(totals.calories)}</dd>
          </div>
          <div className="flex flex-col-reverse border-r border-bosque-3 px-3 sm:px-8">
            <dt className="text-cuerpo-sm text-sobre-bosque-2">{over ? 'kcal sobre la meta' : 'kcal disponibles'}</dt>
            <dd className={`${NUMBER} ${over ? 'text-peligro-viva' : 'text-lima'}`}>{formatNumber(Math.abs(remaining))}</dd>
          </div>
          <div className="flex flex-col-reverse pl-3 sm:pl-8">
            <dt className="text-cuerpo-sm text-sobre-bosque-2">vasos de agua</dt>
            <dd className={NUMBER}>
              {Math.min(glasses, 99)}
              <span className="text-sobre-bosque-2">/8</span>
            </dd>
          </div>
        </dl>

        <div className="flex flex-wrap gap-2.5 pt-1">
          <Button variant="accent" size="lg" icon={Plus} onClick={onRegister}>
            Registrar {MOMENTS[nextMoment].label.toLowerCase()}
          </Button>
          <Button to="/meals" variant="on-dark" size="lg" iconRight={ArrowUpRight}>
            Abrir diario
          </Button>
        </div>
      </div>

      <div className="relative mx-auto shrink-0">
        {/* Un solo dial visible a la vez: compacto en móvil, completo desde sm. */}
        {[
          { size: 208, className: 'sm:hidden' },
          { size: 272, className: 'hidden sm:block' },
        ].map((variant) => (
          <Dial
            key={variant.size}
            value={totals.calories}
            max={targets.targetCalories}
            size={variant.size}
            tone="dark"
            className={variant.className}
            label={`${formatNumber(totals.calories)} de ${formatKcal(targets.targetCalories)}, ${percent} % de tu meta`}
          >
            <p className={variant.size < 240 ? 'font-mono text-[40px] leading-[44px]' : 'font-mono text-cifra-xl'}>
              {percent}
              <span className="text-[22px]"> %</span>
            </p>
            <p className="font-mono text-cifra-sm text-sobre-bosque-2">de {formatKcal(targets.targetCalories)}</p>
          </Dial>
        ))}
      </div>
    </section>
  );
}
