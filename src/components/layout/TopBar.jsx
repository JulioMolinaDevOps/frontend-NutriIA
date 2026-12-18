import { useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bell, Droplet, Menu, Sparkles, TriangleAlert, CircleCheck } from 'lucide-react';
import { useNutrition } from '../../context/NutritionContext';
import { usePopover } from '../../hooks/usePopover';
import { countAttentionAlerts, getDailyAlerts } from '../../utils/alerts';
import { cn } from '../../utils/cn';
import { Button, IconButton, Seal } from '../ui';
import { findNavItem } from './navigation';
import { Wordmark } from './Wordmark';

function AlertsPopover() {
  const { dailyTotals, targets, waterMl } = useNutrition();
  const alerts = useMemo(() => getDailyAlerts(dailyTotals, targets, waterMl), [dailyTotals, targets, waterMl]);
  const attention = countAttentionAlerts(alerts);
  const { open, toggle, close, containerRef, triggerRef } = usePopover();
  const label = attention > 0 ? `Avisos de hoy, ${attention} por revisar` : 'Avisos de hoy';

  return (
    <div ref={containerRef} className="relative">
      <IconButton ref={triggerRef} label={label} icon={Bell} variant="outline" onClick={toggle} aria-expanded={open} aria-haspopup="dialog">
        {attention > 0 && <span className="absolute right-2 top-2 size-2 rounded-full border-2 border-superficie bg-peligro" aria-hidden="true" />}
      </IconButton>
      {open && (
        <div
          role="dialog"
          aria-label="Avisos de hoy"
          className="absolute right-0 top-12 z-50 w-[min(360px,calc(100vw-2rem))] animate-aparecer rounded-card border border-linea bg-superficie p-2 text-tinta shadow-flotante"
        >
          <p className="px-3 pb-1 pt-2 text-titulo-3 font-semibold">Avisos de hoy</p>
          {alerts.length === 0 ? (
            <div className="flex items-center gap-3 px-3 py-4 text-cuerpo-sm text-tinta-2">
              <CircleCheck size={20} strokeWidth={1.75} className="text-exito" aria-hidden="true" />
              Todo en orden por hoy.
            </div>
          ) : (
            <ul className="flex flex-col">
              {alerts.map((alert) => (
                <li key={alert.id} className="flex items-center gap-3 rounded-widget px-3 py-3 hover:bg-superficie-2">
                  {alert.kind === 'sello' ? (
                    <Seal top={alert.top} bottom={alert.bottom} size={48} />
                  ) : (
                    <span
                      className={cn(
                        'flex size-12 shrink-0 items-center justify-center rounded-full',
                        alert.kind === 'aviso' ? 'bg-aviso-suave text-aviso' : 'bg-salvia text-agua'
                      )}
                      aria-hidden="true"
                    >
                      {alert.kind === 'aviso' ? <TriangleAlert size={20} strokeWidth={1.75} /> : <Droplet size={20} strokeWidth={1.75} />}
                    </span>
                  )}
                  <span className="flex min-w-0 flex-col">
                    <span className="text-boton font-semibold">{alert.title}</span>
                    <span className="text-cuerpo-sm text-tinta-2">{alert.detail}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
          <div className="border-t border-linea px-3 pb-1 pt-2">
            <Link to="/dashboard" onClick={() => close()} className="text-boton font-semibold text-marca hover:underline">
              Ver el panel de hoy
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

/** Barra superior: ruta actual, acceso a la IA y avisos calculados del día. */
export function TopBar({ onOpenSidebar }) {
  const { pathname } = useLocation();
  const item = findNavItem(pathname);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-transparent bg-crema/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <IconButton label="Abrir menú" icon={Menu} className="lg:hidden" onClick={onOpenSidebar} />
      <Wordmark to="/dashboard" size="sm" className="lg:hidden" />
      {item && (
        <nav aria-label="Ruta" className="hidden lg:block">
          <ol className="flex items-center gap-2 text-cuerpo-sm text-tinta-3">
            <li>{item.group}</li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="font-semibold text-tinta">
              {item.label}
            </li>
          </ol>
        </nav>
      )}
      <div className="ml-auto flex items-center gap-2">
        {pathname !== '/chat' && (
          <Button to="/chat" variant="ai" icon={Sparkles} className="hidden sm:inline-flex">
            Preguntar a la IA
          </Button>
        )}
        <AlertsPopover />
      </div>
    </header>
  );
}
