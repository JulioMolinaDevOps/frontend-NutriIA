import { CircleCheck, Droplet, TriangleAlert } from 'lucide-react';
import { Card, CardHeader, Seal } from '../../../components/ui';

/** Avisos de hoy: sellos de exceso, alertas cercanas al límite e hidratación. */
export function AlertsCard({ alerts }) {
  const seals = alerts.filter((alert) => alert.kind === 'sello').slice(0, 2);
  const others = alerts.filter((alert) => alert.kind !== 'sello');

  return (
    <Card className="flex flex-col gap-4" aria-labelledby="avisos-hoy">
      <CardHeader id="avisos-hoy" title="Avisos de hoy" />
      {alerts.length === 0 && (
        <div className="flex items-center gap-3 rounded-widget bg-exito-suave px-4 py-3 text-cuerpo-sm text-exito">
          <CircleCheck size={20} strokeWidth={1.75} aria-hidden="true" />
          <span className="text-tinta">Sin excesos ni pendientes por ahora.</span>
        </div>
      )}
      {seals.map((alert) => (
        <div key={alert.id} className="flex items-center gap-4">
          <Seal top={alert.top} bottom={alert.bottom} size={72} />
          <p className="text-cuerpo-sm text-tinta-2">
            <span className="block text-boton font-semibold text-tinta">{alert.title}</span>
            {alert.detail}
          </p>
        </div>
      ))}
      {others.map((alert) => (
        <div
          key={alert.id}
          className={`flex items-start gap-3 rounded-widget px-4 py-3 text-cuerpo-sm ${alert.kind === 'aviso' ? 'bg-aviso-suave' : 'bg-salvia'}`}
        >
          {alert.kind === 'aviso' ? (
            <TriangleAlert size={18} strokeWidth={1.75} className="mt-0.5 shrink-0 text-aviso" aria-hidden="true" />
          ) : (
            <Droplet size={18} strokeWidth={1.75} className="mt-0.5 shrink-0 text-agua" aria-hidden="true" />
          )}
          <p>
            <span className="font-semibold">{alert.title}.</span> <span className="text-tinta-2">{alert.detail}</span>
          </p>
        </div>
      ))}
    </Card>
  );
}
