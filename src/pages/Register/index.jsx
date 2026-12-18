import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, CircleAlert, LockKeyhole, Mail, TriangleAlert, UserRound } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { AuthLayout, PasswordToggle } from '../../components/auth/AuthLayout';
import { Button, Chip, Input, Notice, ProgressBar, RangeBar, Select } from '../../components/ui';
import { ACTIVITY_LEVELS, BMI_LABELS, bmiCategory, calculateBMI, calculateNutritionalTargets, healthyWeightRange } from '../../utils/nutrition-math';
import { formatKcal, formatNumber } from '../../utils/format';
import { cn } from '../../utils/cn';
import { CONDITIONS, MICRONUTRIENTS, PREFERENCES } from '../../utils/profile-options';

const STEPS = [
  { title: 'Cuenta', text: 'Acceso e identidad', heading: 'Crea tu cuenta', description: 'Tus credenciales para entrar a NutrAI.' },
  { title: 'Biometría', text: 'Edad, estatura y peso', heading: 'Tus medidas', description: 'Con ellas calculamos tu gasto energético y tu rango saludable.' },
  { title: 'Estilo de vida', text: 'Actividad, dieta y micronutrientes', heading: 'Tu estilo de vida', description: 'Ajusta tu meta diaria y las recomendaciones de la IA.' },
  { title: 'Perfil clínico', text: 'Condiciones e intolerancias', heading: 'Tu perfil clínico', description: 'Opcional, pero ayuda a que el plan y el asistente te cuiden mejor.' },
];

const decimal = (value) => String(value).replace('.', ',');

function Stepper({ step }) {
  return (
    <ol className="flex flex-col gap-1" aria-label="Pasos del registro">
      {STEPS.map((item, index) => {
        const number = index + 1;
        const done = step > number;
        const current = step === number;
        return (
          <li key={item.title} aria-current={current ? 'step' : undefined} className="relative flex gap-4 pb-6 last:pb-0">
            {index < STEPS.length - 1 && (
              <span aria-hidden="true" className={cn('absolute left-[17px] top-10 h-[calc(100%-2.75rem)] w-0.5', done ? 'bg-lima' : 'bg-bosque-3')} />
            )}
            <span
              className={cn(
                'flex size-9 shrink-0 items-center justify-center rounded-full font-mono text-cifra-sm font-semibold',
                done ? 'bg-lima text-sobre-lima' : current ? 'bg-sobre-bosque text-bosque' : 'border border-bosque-3 text-sobre-bosque-2'
              )}
            >
              {done ? <Check size={16} strokeWidth={2.5} aria-hidden="true" /> : number}
            </span>
            <span className="flex flex-col pt-1">
              <span className={cn('text-boton font-semibold', current || done ? 'text-sobre-bosque' : 'text-sobre-bosque-2')}>{item.title}</span>
              <span className="text-cuerpo-sm text-sobre-bosque-2">{item.text}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function ToggleCard({ selected, onClick, title, hint }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        'flex items-start justify-between gap-3 rounded-widget border px-4 py-3 text-left transition-colors duration-150',
        selected ? 'border-primario bg-salvia' : 'border-linea bg-superficie hover:border-linea-fuerte'
      )}
    >
      <span className="flex flex-col">
        <span className="text-boton font-semibold">{title}</span>
        {hint && <span className="text-cuerpo-sm text-tinta-2">{hint}</span>}
      </span>
      <span
        aria-hidden="true"
        className={cn('mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border', selected ? 'border-primario bg-primario text-sobre-primario' : 'border-linea-fuerte')}
      >
        {selected && <Check size={12} strokeWidth={3} />}
      </span>
    </button>
  );
}

const Register = () => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    gender: 'f',
    age: '28',
    weight: '70',
    height: '170',
    target_weight: '65',
    activity_level: 'moderado',
    food_preference: 'ninguna',
  });
  const [micronutrientPreferences, setMicronutrientPreferences] = useState([]);
  const [activeConditions, setActiveConditions] = useState([]);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleInputChange = (event) => setFormData((prev) => ({ ...prev, [event.target.id]: event.target.value }));
  const toggleIn = (setter, key) => setter((prev) => (prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]));

  const metrics = useMemo(() => {
    const bmi = calculateBMI(formData.weight, formData.height);
    const targetBmi = calculateBMI(formData.target_weight, formData.height);
    const range = healthyWeightRange(formData.height);
    const targets = calculateNutritionalTargets(formData);
    let recommendation = null;
    if (Number.isFinite(targetBmi)) {
      if (targetBmi > 24.9) recommendation = { tone: 'aviso', text: `Con ${formData.height} cm, tu peso objetivo dejaría el IMC en ${decimal(targetBmi.toFixed(1))}, por encima del rango saludable.` };
      else if (targetBmi < 18.5) recommendation = { tone: 'aviso', text: `Con ${formData.height} cm, tu peso objetivo dejaría el IMC en ${decimal(targetBmi.toFixed(1))}, por debajo del rango saludable.` };
      else recommendation = { tone: 'exito', text: 'Tu peso objetivo está dentro del rango saludable para tu estatura.' };
    }
    return { bmi, targetBmi, range, targets, recommendation };
  }, [formData]);

  const handleNextStep = () => {
    setError('');
    if (step === 1) {
      if (!formData.name.trim() || !formData.email.trim() || !formData.password) {
        setError('Completa tu nombre, correo y contraseña para continuar.');
        return;
      }
      if (formData.password.length < 8) {
        setError('La contraseña debe tener al menos 8 caracteres.');
        return;
      }
    }
    if (step === 2 && (!formData.age || !formData.weight || !formData.height || !formData.target_weight)) {
      setError('Indica tu edad, estatura, peso actual y peso objetivo.');
      return;
    }
    setStep((value) => Math.min(value + 1, 4));
  };

  const handlePrevStep = () => {
    setError('');
    setStep((value) => Math.max(value - 1, 1));
  };

  const handleSubmit = async (event) => {
    event?.preventDefault();
    // Enter en un campo de los pasos 1 a 3 avanza de paso; solo el último crea la cuenta.
    if (step < 4) {
      handleNextStep();
      return;
    }
    setError('');

    const targetWeight = parseFloat(formData.target_weight);
    if (!formData.name || !formData.email || !formData.password || !formData.age || !formData.weight || !formData.height) {
      setError('Faltan datos de los pasos anteriores. Revísalos antes de crear tu cuenta.');
      return;
    }
    if (!Number.isFinite(targetWeight)) {
      setError('El peso objetivo no puede estar vacío.');
      return;
    }

    setLoading(true);
    try {
      await register({
        ...formData,
        name: formData.name.trim(),
        email: formData.email.trim(),
        age: parseInt(formData.age, 10),
        weight: parseFloat(formData.weight),
        height: parseFloat(formData.height),
        target_weight: targetWeight,
        micronutrient_preferences: micronutrientPreferences,
        active_conditions: activeConditions,
      });
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'No pudimos crear tu cuenta. Verifica tus datos e inténtalo de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const current = STEPS[step - 1];

  return (
    <AuthLayout title={current.heading} description={current.description} wide aside={<Stepper step={step} />}>
      <div className="flex flex-col gap-2 lg:hidden">
        <p className="font-mono text-cifra-sm text-tinta-3">
          Paso {step} de 4 · {current.title}
        </p>
        <ProgressBar value={step} max={4} size="sm" label={`Paso ${step} de 4`} />
      </div>

      {error && (
        <Notice tone="peligro" icon={CircleAlert}>
          {error}
        </Notice>
      )}

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
        {step === 1 && (
          <div className="grid gap-5 md:grid-cols-2">
            <Input id="name" label="Nombre completo" icon={UserRound} autoComplete="name" maxLength={50} placeholder="Ej.: Laura Méndez" value={formData.name} onChange={handleInputChange} required />
            <Input id="email" type="email" label="Correo electrónico" icon={Mail} autoComplete="email" maxLength={100} placeholder="tu@correo.com" value={formData.email} onChange={handleInputChange} required />
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              label="Contraseña"
              icon={LockKeyhole}
              autoComplete="new-password"
              maxLength={128}
              placeholder="Mínimo 8 caracteres"
              hint="Usa al menos 8 caracteres."
              value={formData.password}
              onChange={handleInputChange}
              required
              trailing={<PasswordToggle visible={showPassword} onToggle={() => setShowPassword((value) => !value)} />}
            />
            <Select id="gender" label="Sexo biológico" hint="Se usa en la fórmula del gasto basal." value={formData.gender} onChange={handleInputChange} required>
              <option value="f">Femenino</option>
              <option value="m">Masculino</option>
              <option value="o">Otro o prefiero no decirlo</option>
            </Select>
          </div>
        )}

        {step === 2 && (
          <div className="flex flex-col gap-6">
            <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
              <Input id="age" type="number" inputMode="numeric" min="10" max="120" label="Edad" unit="años" value={formData.age} onChange={handleInputChange} required />
              <Input id="height" type="number" inputMode="decimal" min="50" max="250" label="Estatura" unit="cm" value={formData.height} onChange={handleInputChange} required />
              <Input id="weight" type="number" inputMode="decimal" step="0.1" min="30" max="300" label="Peso actual" unit="kg" value={formData.weight} onChange={handleInputChange} required />
              <Input id="target_weight" type="number" inputMode="decimal" step="0.1" min="30" max="300" label="Peso objetivo" unit="kg" value={formData.target_weight} onChange={handleInputChange} required />
            </div>

            <div className="flex flex-col gap-5 rounded-card border border-linea bg-superficie-2 p-5">
              <div className="grid gap-5 md:grid-cols-2">
                {[
                  { label: 'IMC actual', value: metrics.bmi },
                  { label: 'IMC con tu objetivo', value: metrics.targetBmi },
                ].map((row) => (
                  <div key={row.label} className="flex flex-col gap-2">
                    <div className="flex items-baseline justify-between">
                      <span className="text-boton font-semibold">{row.label}</span>
                      <span className="font-mono text-cifra">
                        {Number.isFinite(row.value) ? decimal(row.value.toFixed(1)) : '—'}{' '}
                        <span className="text-cifra-sm text-tinta-3">{Number.isFinite(row.value) ? BMI_LABELS[bmiCategory(row.value)] : ''}</span>
                      </span>
                    </div>
                    <RangeBar label={row.label} value={row.value} min={15} max={35} low={18.5} high={24.9} format={(n) => (Number.isFinite(n) ? decimal(Number(n).toFixed(1)) : '—')} />
                  </div>
                ))}
              </div>
              {metrics.range && (
                <p className="text-cuerpo-sm text-tinta-2">
                  Rango de peso saludable para {formData.height} cm:{' '}
                  <span className="font-mono font-medium text-tinta">
                    {formatNumber(metrics.range.min, { decimals: 1 })} – {formatNumber(metrics.range.max, { decimals: 1 })} kg
                  </span>
                </p>
              )}
              {metrics.recommendation && (
                <Notice tone={metrics.recommendation.tone} icon={metrics.recommendation.tone === 'aviso' ? TriangleAlert : Check}>
                  {metrics.recommendation.text}
                </Notice>
              )}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="flex flex-col gap-7">
            <fieldset className="flex flex-col gap-3">
              <legend className="mb-3 text-boton font-semibold">Nivel de actividad</legend>
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {ACTIVITY_LEVELS.map((level) => (
                  <ToggleCard
                    key={level.id}
                    selected={formData.activity_level === level.id}
                    onClick={() => setFormData((prev) => ({ ...prev, activity_level: level.id }))}
                    title={level.label}
                    hint={level.description}
                  />
                ))}
              </div>
            </fieldset>

            <fieldset className="flex flex-col gap-3">
              <legend className="mb-3 text-boton font-semibold">Preferencia alimentaria</legend>
              <div className="flex flex-wrap gap-2">
                {PREFERENCES.map((pref) => (
                  <Chip key={pref.key} selected={formData.food_preference === pref.key} onClick={() => setFormData((prev) => ({ ...prev, food_preference: pref.key }))}>
                    {pref.label}
                  </Chip>
                ))}
              </div>
            </fieldset>

            <fieldset className="flex flex-col gap-3">
              <legend className="mb-1 text-boton font-semibold">Micronutrientes a priorizar</legend>
              <p className="text-cuerpo-sm text-tinta-2">Elige los que quieres reforzar; el plan y el asistente los tendrán en cuenta.</p>
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {MICRONUTRIENTS.map((item) => (
                  <ToggleCard
                    key={item.key}
                    selected={micronutrientPreferences.includes(item.key)}
                    onClick={() => toggleIn(setMicronutrientPreferences, item.key)}
                    title={item.label}
                    hint={item.hint}
                  />
                ))}
              </div>
            </fieldset>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-card bg-salvia px-5 py-4">
              <p className="text-cuerpo-sm text-tinta-2">Con estos datos, tu meta diaria estimada es</p>
              <p className="font-mono text-cifra">
                <span className="font-semibold">{formatKcal(metrics.targets.targetCalories)}</span>
                <span className="text-tinta-2"> · P {metrics.targets.proteinGoal} g · C {metrics.targets.carbsGoal} g · G {metrics.targets.fatsGoal} g</span>
              </p>
            </div>
          </div>
        )}

        {step === 4 && (
          <fieldset className="flex flex-col gap-3">
            <legend className="mb-1 text-boton font-semibold">Condiciones, intolerancias y trastornos</legend>
            <p className="text-cuerpo-sm text-tinta-2">Puedes dejarlo vacío y editarlo después desde tu perfil clínico.</p>
            <div className="flex flex-wrap gap-2">
              {CONDITIONS.map((item) => (
                <Chip key={item.key} selected={activeConditions.includes(item.key)} onClick={() => toggleIn(setActiveConditions, item.key)}>
                  {item.label}
                </Chip>
              ))}
            </div>
          </fieldset>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-linea pt-6">
          {step > 1 ? (
            <Button variant="secondary" icon={ArrowLeft} onClick={handlePrevStep}>
              Volver
            </Button>
          ) : (
            <p className="text-tinta-2">
              ¿Ya tienes cuenta?{' '}
              <Link to="/login" className="font-semibold text-marca hover:underline">
                Inicia sesión
              </Link>
            </p>
          )}
          {step < 4 ? (
            <Button iconRight={ArrowRight} onClick={handleNextStep}>
              Siguiente
            </Button>
          ) : (
            <Button type="submit" loading={loading} icon={Check}>
              Crear cuenta
            </Button>
          )}
        </div>
      </form>
    </AuthLayout>
  );
};

export default Register;
