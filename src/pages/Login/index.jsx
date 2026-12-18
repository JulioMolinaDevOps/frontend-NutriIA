import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CircleAlert, LockKeyhole, Mail } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { AuthLayout, PasswordToggle } from '../../components/auth/AuthLayout';
import { Button, Input, Notice } from '../../components/ui';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('El correo electrónico es obligatorio.');
      return;
    }
    if (!password) {
      setError('Escribe tu contraseña para continuar.');
      return;
    }

    setLoading(true);
    try {
      await login(email.trim(), password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'No pudimos iniciar sesión. Verifica tus datos e inténtalo de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Inicia sesión" description="Usa el correo con el que creaste tu cuenta.">
      {error && (
        <Notice tone="peligro" icon={CircleAlert}>
          {error}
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
        <Input
          id="password"
          type={showPassword ? 'text' : 'password'}
          label="Contraseña"
          icon={LockKeyhole}
          autoComplete="current-password"
          placeholder="Tu contraseña"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
          labelAction={
            <Link to="/forgot-password" className="text-boton font-semibold text-marca hover:underline">
              ¿Olvidaste tu contraseña?
            </Link>
          }
          trailing={<PasswordToggle visible={showPassword} onToggle={() => setShowPassword((value) => !value)} />}
        />
        <Button type="submit" size="lg" block loading={loading}>
          Iniciar sesión
        </Button>
      </form>
      <p className="border-t border-linea pt-6 text-center text-tinta-2">
        ¿Aún no tienes cuenta?{' '}
        <Link to="/register" className="font-semibold text-marca hover:underline">
          Crear cuenta
        </Link>
      </p>
    </AuthLayout>
  );
};

export default Login;
