import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Download, LockKeyhole, ShieldCheck, Sparkles } from 'lucide-react';
import bowlImage from '../../assets/bowl-mediterraneo.webp';
import { Button, Dial, MacroDot, RangeBar } from '../../components/ui';
import { Wordmark } from '../../components/layout/Wordmark';

const STEPS = [
  {
    title: 'Crea tu perfil clínico',
    text: 'Edad, peso, estatura, actividad, condiciones y alergias en cuatro pasos. Con eso calculamos tu gasto y tus metas.',
  },
  {
    title: 'Registra lo que comes',
    text: 'Cada comida con su energía y macronutrientes, escrita a mano o tomada de tu recetario y de tu plan.',
  },
  {
    title: 'Recibe tu plan y tus avisos',
    text: 'Un plan semanal generado con IA, sellos cuando te excedes y un asistente que conoce tu día.',
  },
];

const LABEL_ROWS = [
  { label: 'Proteína', macro: 'proteina', value: '69 g', percent: '60 %' },
  { label: 'Carbohidratos', macro: 'carbohidratos', value: '115 g', percent: '60 %' },
  { label: 'Grasas', macro: 'grasas', value: '37 g', percent: '64 %' },
];

function MiniLabel({ rows = LABEL_ROWS, title = 'Etiqueta del día' }) {
  return (
    <div className="flex flex-col">
      <p className="pb-1.5 font-display text-titulo-3 font-semibold">{title}</p>
      <div className="h-1.5 bg-tinta" aria-hidden="true" />
      {rows.map((row, index) => (
        <div key={row.label} className={`flex items-center gap-2.5 py-1.5 text-cuerpo-sm ${index < rows.length - 1 ? 'border-b border-linea' : ''}`}>
          <MacroDot macro={row.macro} />
          <span className="flex-1">{row.label}</span>
          <span className="font-mono">{row.value}</span>
          <span className="w-11 text-right font-mono">{row.percent}</span>
        </div>
      ))}
      <div className="h-[3px] bg-tinta" aria-hidden="true" />
    </div>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-crema text-tinta">
      <a href="#contenido" className="sr-only-focusable fixed left-4 top-4 z-50 rounded-full bg-lima px-4 py-2 text-boton font-semibold text-sobre-lima">
        Saltar al contenido
      </a>

      <header className="sticky top-0 z-40 border-b border-linea/70 bg-crema/90 backdrop-blur-md">
        <div className="mx-auto flex h-[72px] max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-8">
          <div className="flex items-center gap-10">
            <Wordmark />
            <nav aria-label="Secciones" className="hidden items-center gap-7 text-boton font-medium text-tinta-2 md:flex">
              <a href="#como" className="hover:text-tinta">Cómo funciona</a>
              <a href="#funciones" className="hover:text-tinta">Funciones</a>
              <a href="#ciencia" className="hover:text-tinta">Ciencia y privacidad</a>
            </nav>
          </div>
          <div className="flex items-center gap-2">
            <Button to="/login" variant="ghost" className="hidden sm:inline-flex">
              Iniciar sesión
            </Button>
            <Button to="/register">Crear cuenta</Button>
          </div>
        </div>
      </header>

      <main id="contenido">
        <section aria-labelledby="hero-titulo" className="mx-auto grid max-w-[1280px] items-center gap-12 px-4 pb-20 pt-12 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:pb-28 lg:pt-16">
          <div className="flex flex-col gap-6">
            <p className="etiqueta text-marca">Nutrición preventiva con IA</p>
            <h1 id="hero-titulo" className="font-display text-[44px] font-medium leading-[48px] tracking-[-0.03em] sm:text-display-xl">
              Come mejor, con datos.
            </h1>
            <p className="max-w-[34em] text-cuerpo-lg text-tinta-2">
              NutrAI calcula tus metas a partir de tu perfil clínico, registra lo que comes y te sugiere qué comer después. Nada de dietas genéricas: cifras exactas para tu cuerpo, tus condiciones y tus gustos.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button to="/register" size="lg" iconRight={ArrowRight}>
                Crear cuenta gratis
              </Button>
              <Button to="/login" size="lg" variant="secondary">
                Ya tengo cuenta
              </Button>
            </div>
            <p className="text-cuerpo-sm text-tinta-3">Sin tarjeta de crédito · Descarga tus datos cuando quieras</p>
          </div>

          <div className="relative min-h-[460px] sm:min-h-[520px]">
            <img
              src={bowlImage}
              alt="Bowl con salmón a la parrilla, garbanzos, quinoa, aguacate, pepino y tomate cherry"
              className="absolute right-0 top-0 h-[400px] w-full rounded-band object-cover sm:h-[460px] sm:w-[86%]"
              width="1024"
              height="1024"
            />
            <div data-superficie="bosque" className="absolute bottom-0 left-0 w-[250px] rounded-card bg-bosque p-4 text-sobre-bosque shadow-flotante sm:bottom-10">
              <p className="etiqueta text-sobre-bosque-2">Energía de hoy</p>
              <Dial value={1120} max={1745} size={200} tone="dark" label="Ejemplo: 1.120 de 1.745 kcal">
                <p className="font-mono text-[34px] leading-[38px] tracking-[-0.03em]">1.120</p>
                <p className="font-mono text-cifra-sm text-sobre-bosque-2">de 1.745 kcal</p>
              </Dial>
            </div>
            <div className="absolute -bottom-6 right-2 hidden w-[290px] rounded-card border border-linea bg-superficie p-4 shadow-flotante sm:block">
              <MiniLabel />
            </div>
          </div>
        </section>

        <section id="como" aria-labelledby="como-titulo" data-superficie="bosque" className="relative overflow-hidden bg-bosque text-sobre-bosque">
          <span aria-hidden="true" className="pointer-events-none absolute -right-40 -top-40 size-[520px] rounded-full bg-[radial-gradient(closest-side,rgb(var(--agua-viva)/0.16),transparent)]" />
          <div className="relative mx-auto flex max-w-[1280px] flex-col gap-12 px-4 py-20 sm:px-8 lg:py-24">
            <div className="flex max-w-2xl flex-col gap-3">
              <p className="etiqueta text-lima">Cómo funciona</p>
              <h2 id="como-titulo" className="font-display text-[34px] font-medium leading-[40px] tracking-[-0.025em] sm:text-display">
                Tres pasos, todos los días
              </h2>
              <p className="text-cuerpo-lg text-sobre-bosque-2">El registro toma segundos y cada dato mejora lo que NutrAI te sugiere.</p>
            </div>
            <ol className="grid gap-6 md:grid-cols-3">
              {STEPS.map((step, index) => (
                <li key={step.title} className="flex flex-col gap-3 rounded-card bg-bosque-2 p-6">
                  <span className="font-mono text-cifra-lg text-lima">0{index + 1}</span>
                  <h3 className="text-[20px] font-semibold leading-7">{step.title}</h3>
                  <p className="text-cuerpo text-sobre-bosque-2">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="funciones" aria-labelledby="funciones-titulo" className="mx-auto flex max-w-[1280px] flex-col gap-10 px-4 py-20 sm:px-8 lg:py-24">
          <div className="flex max-w-2xl flex-col gap-3">
            <p className="etiqueta text-marca">Funciones</p>
            <h2 id="funciones-titulo" className="font-display text-[34px] font-medium leading-[40px] tracking-[-0.025em] sm:text-display">
              Todo lo que necesitas para comer con intención
            </h2>
          </div>
          <div className="grid gap-5 lg:grid-cols-6">
            <article className="flex flex-col gap-6 rounded-card border border-linea bg-superficie p-7 lg:col-span-3">
              <div className="flex flex-col gap-2">
                <h3 className="text-[20px] font-semibold leading-7">Diario con etiqueta nutricional</h3>
                <p className="text-tinta-2">Tu día se resume como la tabla de un empaque: energía, macros y porcentaje de tu meta.</p>
              </div>
              <div className="rounded-widget border border-linea p-4">
                <MiniLabel
                  title="Información nutricional"
                  rows={[
                    { label: 'Proteína', macro: 'proteina', value: '75 g', percent: '65 %' },
                    { label: 'Carbohidratos', macro: 'carbohidratos', value: '122 g', percent: '64 %' },
                    { label: 'Grasas', macro: 'grasas', value: '61 g', percent: '105 %' },
                  ]}
                />
              </div>
            </article>

            <article className="flex flex-col justify-between gap-6 rounded-card bg-lima p-7 text-sobre-lima lg:col-span-3">
              <div className="flex flex-col gap-2">
                <h3 className="text-[20px] font-semibold leading-7">Un asistente que te escucha</h3>
                <p className="text-sobre-lima/80">Pregunta por voz o por texto. Responde con tu perfil y tu diario a la vista, y puede leerte la respuesta.</p>
              </div>
              <div className="flex flex-col gap-2">
                <p className="max-w-[260px] self-end rounded-[16px_6px_16px_16px] bg-superficie px-4 py-2.5 text-cuerpo-sm text-tinta">¿Qué ceno sin lácteos?</p>
                <p className="flex max-w-[320px] items-start gap-2 rounded-[6px_16px_16px_16px] bg-bosque px-4 py-2.5 text-cuerpo-sm text-sobre-bosque">
                  <Sparkles size={16} strokeWidth={1.75} className="mt-0.5 shrink-0 text-pomelo-viva" aria-hidden="true" />
                  Pescado blanco al horno con quinoa: 430 kcal y solo 7 g de grasa.
                </p>
              </div>
            </article>

            <article className="flex flex-col gap-5 rounded-card border border-linea bg-superficie p-7 lg:col-span-2">
              <h3 className="text-[20px] font-semibold leading-7">Plan semanal con IA</h3>
              <p className="text-tinta-2">Siete días de comidas que excluyen tus alergias y explican por qué te convienen.</p>
              <div className="grid grid-cols-7 gap-1 text-center text-cifra-sm font-semibold" aria-hidden="true">
                {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((day) => (
                  <span key={day} className={`rounded-full py-1.5 ${day === 'V' ? 'bg-primario text-sobre-primario' : 'bg-pozo text-tinta-2'}`}>
                    {day}
                  </span>
                ))}
              </div>
            </article>

            <article className="flex flex-col gap-5 rounded-card border border-linea bg-superficie p-7 lg:col-span-2">
              <h3 className="text-[20px] font-semibold leading-7">Rangos de referencia</h3>
              <p className="text-tinta-2">Tu IMC y el reparto de tu energía, leídos como en un informe de laboratorio.</p>
              <RangeBar label="IMC de ejemplo" value={23.5} min={15} max={35} low={18.5} high={24.9} format={(n) => String(n).replace('.', ',')} />
            </article>

            <article className="flex flex-col gap-5 rounded-card bg-salvia p-7 lg:col-span-2">
              <h3 className="text-[20px] font-semibold leading-7">Avisos que sí sirven</h3>
              <p className="text-tinta-2">Sellos de exceso como los del etiquetado frontal, solo cuando de verdad te pasas de tu meta.</p>
              <div className="flex items-center gap-3">
                <span className="sello flex size-16 items-center justify-center bg-sello" aria-hidden="true">
                  <span className="sello flex size-14 items-center justify-center bg-sobre-sello">
                    <span className="sello flex size-[52px] flex-col items-center justify-center bg-sello font-display text-sobre-sello">
                      <span className="text-[8px] font-bold leading-none">ALTO EN</span>
                      <span className="text-[9px] font-extrabold leading-none">GRASAS</span>
                    </span>
                  </span>
                </span>
                <p className="text-cuerpo-sm text-tinta-2">Superaste tu meta de grasas en 3 g.</p>
              </div>
            </article>
          </div>
        </section>

        <section id="ciencia" aria-labelledby="ciencia-titulo" className="bg-salvia">
          <div className="mx-auto grid max-w-[1280px] gap-12 px-4 py-20 sm:px-8 lg:grid-cols-2 lg:py-24">
            <div className="flex flex-col gap-5">
              <p className="etiqueta text-marca">Ciencia</p>
              <h2 id="ciencia-titulo" className="font-display text-[34px] font-medium leading-[40px] tracking-[-0.025em] sm:text-display">
                Cálculos que puedes revisar
              </h2>
              <p className="text-cuerpo-lg text-tinta-2">Tu meta diaria no sale de una caja negra: NutrAI te muestra cada paso de la cuenta.</p>
              <p className="flex flex-wrap items-center gap-2 font-mono text-cifra">
                <span className="rounded-full bg-superficie px-3 py-1.5">gasto basal</span>
                <span className="text-tinta-3">×</span>
                <span className="rounded-full bg-superficie px-3 py-1.5">actividad</span>
                <span className="text-tinta-3">±</span>
                <span className="rounded-full bg-superficie px-3 py-1.5">objetivo</span>
                <span className="text-tinta-3">=</span>
                <span className="rounded-full bg-primario px-3 py-1.5 text-sobre-primario">tu meta</span>
              </p>
              <p className="text-cuerpo-sm text-tinta-3">Gasto basal con la ecuación de Harris-Benedict y factores de actividad de 1,2 a 1,9.</p>
            </div>
            <div className="flex flex-col gap-5 lg:pt-10">
              <h3 className="text-[20px] font-semibold leading-7">Tus datos son tuyos</h3>
              <ul className="flex flex-col gap-4">
                {[
                  { icon: Download, text: 'Descarga tu perfil y todo tu diario en un archivo cuando quieras.' },
                  { icon: LockKeyhole, text: 'Tu contraseña se guarda cifrada y tu sesión se protege con token.' },
                  { icon: ShieldCheck, text: 'La IA sugiere y explica; nunca diagnostica ni reemplaza a tu médico.' },
                ].map(({ icon: Icon, text }) => (
                  <li key={text} className="flex items-start gap-3 rounded-widget bg-superficie p-4">
                    <Icon size={20} strokeWidth={1.75} className="mt-0.5 shrink-0 text-marca" aria-hidden="true" />
                    <span>{text}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section aria-labelledby="cta-titulo" className="mx-auto max-w-[1280px] px-4 py-20 sm:px-8">
          <div data-superficie="bosque" className="relative flex flex-wrap items-center justify-between gap-8 overflow-hidden rounded-band bg-bosque px-8 py-14 text-sobre-bosque sm:px-12">
            <span aria-hidden="true" className="pointer-events-none absolute -bottom-48 right-24 size-[480px] rounded-full bg-[radial-gradient(closest-side,rgb(var(--lima)/0.18),transparent)]" />
            <div className="relative flex max-w-2xl flex-col gap-3">
              <h2 id="cta-titulo" className="font-display text-[34px] font-medium leading-[40px] tracking-[-0.025em] sm:text-display">
                Empieza hoy tu plan preventivo
              </h2>
              <p className="text-cuerpo-lg text-sobre-bosque-2">Tu perfil clínico toma cuatro pasos. Tu primera etiqueta del día, una comida.</p>
            </div>
            <Button to="/register" variant="accent" size="lg" iconRight={ArrowUpRight} className="relative">
              Crear cuenta gratis
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t border-linea">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-4 py-8 sm:px-8">
          <div className="flex flex-wrap items-center gap-4">
            <Wordmark size="sm" />
            <span className="text-cuerpo-sm text-tinta-3">Proyecto académico · 2026</span>
          </div>
          <nav aria-label="Pie de página" className="flex flex-wrap gap-6 text-boton text-tinta-2">
            <Link to="/login" className="hover:text-tinta">Iniciar sesión</Link>
            <Link to="/register" className="hover:text-tinta">Crear cuenta</Link>
            <a href="#ciencia" className="hover:text-tinta">Privacidad</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
