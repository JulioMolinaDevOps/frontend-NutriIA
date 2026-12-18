import { useEffect, useState } from 'react';
import axios from 'axios';
import { ArrowDown, ArrowUp, ArrowUpDown, CircleAlert, Lock, Search, ShieldCheck, ShieldOff, Unlock, Users } from 'lucide-react';
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useAuth } from '../../context/AuthContext';
import { useNotificationSystem } from '../../context/NotificationContext';
import { API_URL } from '../../services/config';
import { useChartColors } from '../../hooks/useChartColors';
import { Avatar, Badge, Button, Card, CardHeader, ConfirmDialog, EmptyState, Input, Notice, PageHeader, PageLoader } from '../../components/ui';
import { formatNumber, formatShortDate } from '../../utils/format';
import { ACTIVITY_LEVELS, calculateBMI } from '../../utils/nutrition-math';
import { cn } from '../../utils/cn';

const COLUMNS = [
  { id: 'name', label: 'Usuario' },
  { id: 'role', label: 'Rol' },
  { id: 'created_at', label: 'Ingreso' },
];

const average = (values) => (values.length ? values.reduce((acc, value) => acc + value, 0) / values.length : null);
const normalize = (text = '') => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

function compare(a, b, field) {
  if (field === 'created_at') return new Date(a.created_at) - new Date(b.created_at);
  return String(a[field] ?? '').localeCompare(String(b[field] ?? ''), 'es');
}

function ActivityChart({ users }) {
  const colors = useChartColors();
  const data = ACTIVITY_LEVELS.map((level) => ({ label: level.label, value: users.filter((user) => (user.activity_level || 'moderado') === level.id).length }));
  return (
    <Card className="flex flex-col gap-4" aria-labelledby="admin-actividad">
      <CardHeader id="admin-actividad" title="Usuarios por nivel de actividad" />
      <div aria-hidden="true" className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 0, right: 16, bottom: 0, left: 8 }} accessibilityLayer={false}>
            <XAxis type="number" allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: colors['tinta-3'], fontSize: 12 }} />
            <YAxis type="category" dataKey="label" width={88} tickLine={false} axisLine={false} tick={{ fill: colors['tinta-2'], fontSize: 12 }} />
            <Tooltip
              cursor={{ fill: colors.pozo, opacity: 0.7 }}
              content={({ active, payload }) =>
                active && payload?.length ? (
                  <div className="rounded-widget border border-linea bg-superficie px-3 py-2 font-mono text-cifra-sm text-tinta shadow-flotante">
                    {payload[0].payload.label}: {payload[0].value}
                  </div>
                ) : null
              }
            />
            <Bar dataKey="value" radius={[0, 6, 6, 0]} maxBarSize={22}>
              {data.map((item) => (
                <Cell key={item.label} fill={colors.primario} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <table className="sr-only">
        <caption>Usuarios por nivel de actividad</caption>
        <tbody>
          {data.map((item) => (
            <tr key={item.label}>
              <th scope="row">{item.label}</th>
              <td>{item.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

const AdminPanel = () => {
  const { user: currentUser } = useAuth();
  const { triggerToast } = useNotificationSystem();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState({ field: 'created_at', direction: 'desc' });
  const [pending, setPending] = useState(null);
  const [working, setWorking] = useState(false);

  useEffect(() => {
    let active = true;
    axios
      .get(`${API_URL}/admin/users`)
      .then((res) => {
        if (active) setUsers(Array.isArray(res.data) ? res.data : []);
      })
      .catch(() => {
        if (active) setLoadError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <PageLoader label="Cargando usuarios…" />;

  const bmis = users.map((user) => calculateBMI(user.weight, user.height)).filter(Number.isFinite);
  const ages = users.map((user) => Number(user.age)).filter((age) => age > 0);
  const kpis = [
    { label: 'Usuarios', value: formatNumber(users.length) },
    { label: 'Administradores', value: formatNumber(users.filter((user) => user.role === 'admin').length) },
    { label: 'Bloqueados', value: formatNumber(users.filter((user) => user.is_blocked).length) },
    { label: 'Edad promedio', value: ages.length ? `${Math.round(average(ages))} años` : '—' },
    { label: 'IMC promedio', value: bmis.length ? formatNumber(average(bmis), { decimals: 1 }) : '—' },
  ];

  const q = normalize(query.trim());
  const rows = users
    .filter((user) => !q || normalize(user.name).includes(q) || normalize(user.email).includes(q))
    .sort((a, b) => (sort.direction === 'asc' ? 1 : -1) * compare(a, b, sort.field));

  const sortBy = (field) =>
    setSort((prev) => ({ field, direction: prev.field === field && prev.direction === 'asc' ? 'desc' : 'asc' }));

  const confirm = async () => {
    if (!pending) return;
    const { user, action } = pending;
    setWorking(true);
    try {
      if (action === 'role') {
        const role = user.role === 'admin' ? 'user' : 'admin';
        await axios.put(`${API_URL}/admin/users/${user.id}/role`, { role });
        setUsers((prev) => prev.map((item) => (item.id === user.id ? { ...item, role } : item)));
        triggerToast(role === 'admin' ? `${user.name} ahora es administrador.` : `${user.name} ahora es usuario regular.`, 'success');
      } else {
        const is_blocked = !user.is_blocked;
        await axios.put(`${API_URL}/admin/users/${user.id}/block`, { is_blocked });
        setUsers((prev) => prev.map((item) => (item.id === user.id ? { ...item, is_blocked } : item)));
        triggerToast(is_blocked ? `Bloqueaste la cuenta de ${user.name}.` : `Desbloqueaste la cuenta de ${user.name}.`, 'success');
      }
      setPending(null);
    } catch (err) {
      triggerToast(err.response?.data?.error || 'No pudimos aplicar el cambio.', 'error');
    } finally {
      setWorking(false);
    }
  };

  const dialog = pending
    ? pending.action === 'role'
      ? {
          title: pending.user.role === 'admin' ? '¿Quitar permisos de administrador?' : '¿Dar permisos de administrador?',
          description:
            pending.user.role === 'admin'
              ? `${pending.user.name} dejará de ver este panel.`
              : `${pending.user.name} podrá ver todos los usuarios, cambiar roles y bloquear cuentas.`,
          confirmLabel: pending.user.role === 'admin' ? 'Quitar permisos' : 'Dar permisos',
          tone: 'primary',
        }
      : {
          title: pending.user.is_blocked ? '¿Desbloquear esta cuenta?' : '¿Bloquear esta cuenta?',
          description: pending.user.is_blocked ? `${pending.user.name} podrá volver a iniciar sesión.` : `${pending.user.name} no podrá iniciar sesión hasta que la desbloquees.`,
          confirmLabel: pending.user.is_blocked ? 'Desbloquear' : 'Bloquear',
          tone: pending.user.is_blocked ? 'primary' : 'danger',
        }
    : null;

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Administración"
        description="Usuarios registrados, roles y estado de las cuentas."
        actions={
          <Badge tone="lima" icon={ShieldCheck}>
            Solo administradores
          </Badge>
        }
      />

      {loadError && (
        <Notice tone="peligro" icon={CircleAlert} title="No pudimos cargar los usuarios">
          Revisa tu conexión o que tu cuenta tenga permisos de administrador.
        </Notice>
      )}

      <dl className="grid grid-cols-2 gap-4 md:grid-cols-5">
        {kpis.map((kpi) => (
          <Card key={kpi.label} as="div" padding="sm" className="flex flex-col gap-1">
            <dt className="etiqueta text-tinta-3">{kpi.label}</dt>
            <dd className="font-mono text-cifra-lg">{kpi.value}</dd>
          </Card>
        ))}
      </dl>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Card padding="none" className="overflow-hidden" aria-labelledby="admin-usuarios">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
            <h2 id="admin-usuarios" className="text-titulo-3 font-semibold">
              Usuarios registrados
            </h2>
            <Input
              id="buscar-usuario"
              label="Buscar usuario"
              labelClassName="sr-only"
              icon={Search}
              type="search"
              placeholder="Nombre o correo"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="w-full sm:w-72"
            />
          </div>
          {rows.length === 0 ? (
            <EmptyState icon={Users} title="Sin resultados" description={q ? `Nadie coincide con «${query.trim()}».` : 'Aún no hay usuarios.'} />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left">
                <thead>
                  <tr className="border-y border-linea bg-superficie-2">
                    {COLUMNS.map((column) => {
                      const active = sort.field === column.id;
                      const Icon = active ? (sort.direction === 'asc' ? ArrowUp : ArrowDown) : ArrowUpDown;
                      return (
                        <th
                          key={column.id}
                          scope="col"
                          aria-sort={active ? (sort.direction === 'asc' ? 'ascending' : 'descending') : 'none'}
                          className={cn('py-2 pr-4 font-normal', column.id === 'name' ? 'pl-5' : '')}
                        >
                          <button type="button" onClick={() => sortBy(column.id)} className="etiqueta inline-flex items-center gap-1.5 rounded-icono px-1 py-1 text-tinta-3 hover:text-tinta">
                            {column.label}
                            <Icon size={13} strokeWidth={2} aria-hidden="true" />
                          </button>
                        </th>
                      );
                    })}
                    <th scope="col" className="py-2 pr-5">
                      <span className="sr-only">Acciones</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((user) => {
                    const self = String(user.id) === String(currentUser?.id);
                    const bmi = calculateBMI(user.weight, user.height);
                    return (
                      <tr key={user.id} className="border-b border-linea last:border-b-0">
                        <td className="py-3 pl-5 pr-4">
                          <span className="flex items-center gap-3">
                            <Avatar name={user.name} size={36} tone={user.role === 'admin' ? 'lima' : 'salvia'} />
                            <span className="min-w-0">
                              <span className="block text-cuerpo-sm font-semibold">
                                {user.name} {self && <span className="font-normal text-tinta-3">(tú)</span>}
                              </span>
                              <span className="block text-cifra-sm text-tinta-3">{user.email}</span>
                              <span className="block whitespace-nowrap font-mono text-cifra-sm text-tinta-3">
                                {[user.age ? `${user.age} años` : null, user.weight ? `${formatNumber(user.weight)} kg` : null, Number.isFinite(bmi) ? `IMC ${formatNumber(bmi, { decimals: 1 })}` : null]
                                  .filter(Boolean)
                                  .join(' · ') || 'Sin datos físicos'}
                              </span>
                            </span>
                          </span>
                        </td>
                        <td className="py-3 pr-4">
                          <span className="flex flex-wrap gap-1.5">
                            <Badge tone={user.role === 'admin' ? 'lima' : 'neutral'}>{user.role === 'admin' ? 'Administrador' : 'Usuario'}</Badge>
                            {user.is_blocked && <Badge tone="peligro">Bloqueado</Badge>}
                          </span>
                        </td>
                        <td className="whitespace-nowrap py-3 pr-4 font-mono text-cifra-sm text-tinta-2">{user.created_at ? formatShortDate(user.created_at) : '—'}</td>
                        <td className="py-3 pr-5">
                          <span className="flex justify-end gap-1.5">
                            <Button
                              variant="ghost"
                              size="sm"
                              icon={user.role === 'admin' ? ShieldOff : ShieldCheck}
                              disabled={self}
                              title={self ? 'No puedes cambiar tu propio rol' : undefined}
                              onClick={() => setPending({ user, action: 'role' })}
                            >
                              {user.role === 'admin' ? 'Quitar admin' : 'Hacer admin'}
                            </Button>
                            <Button
                              variant={user.is_blocked ? 'ghost' : 'danger-ghost'}
                              size="sm"
                              icon={user.is_blocked ? Unlock : Lock}
                              disabled={self}
                              title={self ? 'No puedes bloquear tu propia cuenta' : undefined}
                              onClick={() => setPending({ user, action: 'block' })}
                            >
                              {user.is_blocked ? 'Desbloquear' : 'Bloquear'}
                            </Button>
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <ActivityChart users={users} />
      </div>

      <ConfirmDialog
        open={Boolean(pending)}
        title={dialog?.title ?? ''}
        description={dialog?.description ?? ''}
        confirmLabel={dialog?.confirmLabel}
        tone={dialog?.tone}
        loading={working}
        onConfirm={confirm}
        onCancel={() => setPending(null)}
      />
    </div>
  );
};

export default AdminPanel;
