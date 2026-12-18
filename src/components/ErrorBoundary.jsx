import React from 'react';
import { House, RefreshCw, TriangleAlert } from 'lucide-react';

/**
 * Captura errores de render para que la app no quede en blanco.
 * Vive fuera del Router, por eso usa enlaces nativos y no <Link>.
 */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    if (import.meta.env.DEV) {
      console.error('ErrorBoundary capturó un error:', error, errorInfo);
    }
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="flex min-h-screen items-center justify-center bg-crema p-6 text-tinta">
        <div className="flex w-full max-w-md flex-col items-center gap-5 rounded-card border border-linea bg-superficie p-8 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-peligro-suave text-peligro" aria-hidden="true">
            <TriangleAlert size={26} strokeWidth={1.75} />
          </span>
          <div className="flex flex-col gap-2">
            <h1 className="font-display text-titulo-2 font-semibold">Algo salió mal</h1>
            <p className="text-cuerpo text-tinta-2">Ocurrió un error inesperado en la pantalla. Tus datos están guardados; recarga para continuar.</p>
          </div>
          <div className="flex w-full flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-primario px-5 text-boton font-semibold text-sobre-primario hover:bg-primario-hover"
            >
              <RefreshCw size={16} strokeWidth={2} aria-hidden="true" />
              Recargar
            </button>
            <a
              href="/"
              className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full border border-linea bg-superficie px-5 text-boton font-semibold text-tinta hover:bg-superficie-2"
            >
              <House size={16} strokeWidth={2} aria-hidden="true" />
              Ir al inicio
            </a>
          </div>
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;
