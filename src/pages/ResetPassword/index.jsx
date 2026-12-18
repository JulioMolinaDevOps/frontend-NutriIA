import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { CircleAlert, CircleCheck, LockKeyhole, TriangleAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { AuthLayout, PasswordToggle } from '../../components/auth/AuthLayout';
import { Button, Input, Notice } from '../../components/ui';

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { resetPassword } = useAuth();
  const token = useMemo(() => searchParams.get('token') || '', [searchParams]);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const mismatch = confirmPassword.length > 0 && password !== confirmPassword;
  const tooShort = password.length > 0 && password.length < 8;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (!token) {
      setError('El enlace no incluye un código válido. Solicita uno nuevo.');
      return;
    }
    if (password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setLoading(true);
    try {
      const data = await resetPassword(token, password);
      setSuccess(data?.message || 'Contraseña actualizada. Te llevamos a iniciar sesión.');
      window.setTimeout(() => navigate('/login'), 1400);
    } catch (err) {
      setError(err.message || 'No pudimos actualizar la contraseña. Solicita un enlace nuevo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Crea una contraseña nueva" description="Usa al menos 8 caracteres." backTo="/login" backLabel="Volver a iniciar sesión">
      {!token && (
        <Notice tone="aviso" icon={TriangleAlert} title="Enlace incompleto">
          Este enlace no trae el código de recuperación.{' '}
          <Link to="/forgot-password" className="font-semibold underline">
            Solicita uno nuevo
          </Link>
          .
        </Notice>
      )}
      {error && (
        <Notice tone="peligro" icon={CircleAlert}>
          {error}
        </Notice>
      )}
      {success && (
        <Notice tone="exito" icon={CircleCheck} role="status">
          {success}
        </Notice>
      )}
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        <Input
          id="password"
          type={visible ? 'text' : 'password'}
          label="Contraseña nueva"
          icon={LockKeyhole}
          autoComplete="new-password"
          minLength={8}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
          error={tooShort ? 'Te faltan caracteres: mínimo 8.' : undefined}
          trailing={<PasswordToggle visible={visible} onToggle={() => setVisible((value) => !value)} />}
        />
        <Input
          id="confirmPassword"
          type={visible ? 'text' : 'password'}
          label="Confirma la contraseña"
          icon={LockKeyhole}
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          required
          error={mismatch ? 'Las contraseñas no coinciden.' : undefined}
          hint={!mismatch && confirmPassword && password === confirmPassword ? 'Las contraseñas coinciden.' : undefined}
        />
        <Button type="submit" size="lg" block loading={loading} disabled={!token}>
          Actualizar contraseña
        </Button>
      </form>
    </AuthLayout>
  );
};

export default ResetPassword;
