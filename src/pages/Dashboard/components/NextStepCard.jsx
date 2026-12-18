import { ArrowUpRight, Plus } from 'lucide-react';
import { Button, Card, ProgressBar } from '../../../components/ui';
import { getMoment } from '../../../utils/foods';
import { formatKcal, formatNumber } from '../../../utils/format';

/**
 * Tarjeta destacada lima: la siguiente acción recomendada.
 * Prioriza la comida pendiente del plan y muestra cómo quedaría el día si se registra.
 */
export function NextStepCard({ suggestion, alerts, consumed, goal, hasPlan, onLogSuggestion, logging }) {
  const seal = alerts.find((alert) => alert.kind === 'sello');

  let title;
  let body;
  let detail = null;
  let action;

  if (suggestion) {
    const moment = getMoment(suggestion.moment).label.toLowerCase();
    const after = consumed + suggestion.calories;
    title = `Para tu ${moment}: ${suggestion.name}`;
    body = `${formatKcal(suggestion.calories)} · P ${formatNumber(suggestion.proteins)} g · C ${formatNumber(suggestion.carbs)} g · G ${formatNumber(suggestion.fats)} g`;
    detail = (
      <div className="flex flex-col gap-1.5">
        <div className="flex items-baseline justify-between gap-3 font-mono text-cifra-sm">
          <span>Si la registras</span>
          <span>
            {formatNumber(after)} / {formatKcal(goal)}
          </span>
        </div>
        <ProgressBar value={after} max={goal} tone="sobre-lima" track="lima" size="sm" label={`Tu día quedaría en ${formatNumber(after)} de ${formatKcal(goal)}`} />
        <p className="text-cuerpo-sm text-sobre-lima/80">
          {after <= goal ? 'Cabe en lo que te queda hoy.' : 'Supera tu meta del día; considera una porción menor.'}
        </p>
      </div>
    );
    action = (
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="bosque" icon={Plus} onClick={onLogSuggestion} loading={logging}>
          Registrar como {moment}
        </Button>
        <Button to="/plans" variant="link" iconRight={ArrowUpRight} className="!text-sobre-lima">
          Ver plan
        </Button>
      </div>
    );
  } else if (seal) {
    title = 'Equilibra el resto del día';
    body = `${seal.detail} Elige opciones con verduras, proteína magra y agua.`;
    action = (
      <Button to="/chat" variant="bosque" iconRight={ArrowUpRight}>
        Pedir ideas a la IA
      </Button>
    );
  } else if (hasPlan) {
    title = 'Tu plan de hoy está al día';
    body = 'No quedan comidas del plan por delante. Revisa lo que viene mañana o ajusta tu semana.';
    action = (
      <Button to="/plans" variant="bosque" iconRight={ArrowUpRight}>
        Ver el plan
      </Button>
    );
  } else {
    title = 'Genera tu plan semanal con IA';
    body = 'Siete días de comidas ajustadas a tu meta, tus condiciones y tus alergias.';
    action = (
      <Button to="/plans" variant="bosque" iconRight={ArrowUpRight}>
        Ir al plan
      </Button>
    );
  }

  return (
    <Card tone="lima" className="flex flex-col gap-3" aria-labelledby="siguiente-paso">
      <p className="etiqueta text-sobre-lima/80">Siguiente paso</p>
      <h2 id="siguiente-paso" className="font-display text-[26px] font-medium leading-8 tracking-[-0.02em]">
        {title}
      </h2>
      <p className={suggestion ? 'font-mono text-cifra-sm text-sobre-lima/80' : 'text-cuerpo-sm text-sobre-lima/80'}>{body}</p>
      <div className="mt-auto flex flex-col gap-4 pt-2">
        {detail}
        {action}
      </div>
    </Card>
  );
}
