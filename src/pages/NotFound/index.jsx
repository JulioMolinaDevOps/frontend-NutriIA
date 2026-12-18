import { useNavigate } from 'react-router-dom';
import { ArrowLeft, House } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Button, Dial } from '../../components/ui';
import { Wordmark } from '../../components/layout/Wordmark';

/** Ruta inexistente: ofrece volver al panel (con sesión) o al inicio. */
const NotFound = () => {
  const { token } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen flex-col bg-crema px-6 py-8 text-tinta sm:px-10">
      <Wordmark to={token ? '/dashboard' : '/'} />
      <main className="flex flex-1 flex-col items-center justify-center gap-8 text-center">
        <Dial value={0} max={100} size={220} label="Sin lectura">
          <p className="font-mono text-cifra-xl">404</p>
          <p className="font-mono text-cifra-sm text-tinta-3">sin lectura</p>
        </Dial>
        <div className="flex max-w-md flex-col gap-3">
          <h1 className="font-display text-titulo-1 font-medium">Esta página no existe</h1>
          <p className="text-tinta-2">La dirección que abriste no corresponde a ninguna sección de NutrAI. Revisa el enlace o vuelve a un lugar conocido.</p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <Button to={token ? '/dashboard' : '/'} icon={House}>
            {token ? 'Ir al panel' : 'Ir al inicio'}
          </Button>
          <Button variant="secondary" icon={ArrowLeft} onClick={() => navigate(-1)}>
            Volver atrás
          </Button>
        </div>
      </main>
    </div>
  );
};

export default NotFound;
