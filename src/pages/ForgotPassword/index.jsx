import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CircleAlert, CircleCheck, Mail, Send } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { AuthLayout } from '../../components/auth/AuthLayout';
import { Button, Input, Notice } from '../../components/ui';

const ForgotPassword = () => {
  const { requestPasswordReset } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (!email.trim()) {
      setError('El correo electrónico es obligatorio.');
      return;
    }

    setLoading(true);
    try {
      const data = await requestPasswordReset(email.trim());
      setSuccess(data?.message || 'Si el correo está registrado, te enviamos un enlace para crear una contraseña nueva.');
    } catch (err) {
      setError(err.message || 'No pudimos enviar el enlace. Inténtalo de nuevo en unos minutos.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Recupera tu acceso"
      description="Te enviaremos un enlace para crear una contraseña nueva."
      backTo="/login"
      backLabel="Volver a iniciar sesión"
    >
      {error && (
        <Notice tone="peligro" icon={CircleAlert}>
          {error}
        </Notice>
      )}
      {success && (
        <Notice tone="exito" icon={CircleCheck} role="status" title="Revisa tu correo">
          {success}
        </Notice>
      )}
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        <Input
          id="email"
          type="email"
          label="Correo electrónico"
          icon={Mail}
          autoComplete="email"
          maxLength={100}
          placeholder="tu@correo.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
        <Button type="submit" size="lg" block icon={Send} loading={loading}>
          Enviar enlace
        </Button>
      </form>
      <p className="border-t border-linea pt-6 text-center text-tinta-2">
        ¿La recordaste?{' '}
        <Link to="/login" className="font-semibold text-marca hover:underline">
          Inicia sesión
        </Link>
      </p>
    </AuthLayout>
  );
};

export default ForgotPassword;
