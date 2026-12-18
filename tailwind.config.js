/** @type {import('tailwindcss').Config} */

// Colores del sistema de diseño NutrAI. Cada token vive en src/styles/tokens.css
// como canales RGB, así que todas las clases aceptan opacidad (bg-bosque/80).
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

const colorTokens = [
  'crema', 'superficie', 'superficie-2', 'salvia', 'pozo', 'linea', 'linea-fuerte',
  'tinta', 'tinta-2', 'tinta-3',
  'bosque', 'bosque-2', 'bosque-3', 'sobre-bosque', 'sobre-bosque-2',
  'marca', 'primario', 'primario-hover', 'sobre-primario',
  'lima', 'lima-hover', 'sobre-lima',
  'pomelo', 'pomelo-tinta', 'pomelo-suave', 'sobre-pomelo', 'pomelo-viva',
  'proteina', 'carbohidratos', 'grasas', 'agua',
  'proteina-viva', 'carbohidratos-viva', 'grasas-viva', 'agua-viva',
  'exito', 'exito-suave', 'aviso', 'aviso-suave', 'peligro', 'peligro-suave', 'sobre-peligro',
  'peligro-viva', 'aviso-viva',
  'sello', 'sobre-sello', 'foco', 'foco-invertido', 'velo',
];

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: Object.fromEntries(colorTokens.map((name) => [name, token(name)])),
      fontFamily: {
        display: ['"Archivo Variable"', '"Helvetica Neue"', 'Arial', 'sans-serif'],
        sans: ['"Geist Variable"', '"Segoe UI"', 'system-ui', 'sans-serif'],
        mono: ['"Geist Mono Variable"', 'ui-monospace', '"SF Mono"', 'Consolas', 'monospace'],
      },
      fontSize: {
        'display-xl': ['64px', { lineHeight: '64px', letterSpacing: '-0.03em' }],
        display: ['44px', { lineHeight: '48px', letterSpacing: '-0.025em' }],
        'titulo-1': ['32px', { lineHeight: '36px', letterSpacing: '-0.02em' }],
        'titulo-2': ['22px', { lineHeight: '28px', letterSpacing: '-0.01em' }],
        'titulo-3': ['17px', { lineHeight: '24px' }],
        'cuerpo-lg': ['17px', { lineHeight: '26px' }],
        cuerpo: ['15px', { lineHeight: '24px' }],
        'cuerpo-sm': ['13px', { lineHeight: '20px' }],
        boton: ['14px', { lineHeight: '20px' }],
        etiqueta: ['12px', { lineHeight: '16px', letterSpacing: '0.08em' }],
        'cifra-xl': ['48px', { lineHeight: '52px', letterSpacing: '-0.03em' }],
        'cifra-lg': ['32px', { lineHeight: '36px', letterSpacing: '-0.03em' }],
        cifra: ['15px', { lineHeight: '20px' }],
        'cifra-sm': ['12px', { lineHeight: '16px' }],
      },
      borderRadius: {
        icono: '10px',
        input: '12px',
        widget: '18px',
        card: '24px',
        band: '28px',
      },
      boxShadow: {
        flotante: 'var(--sombra-flotante)',
        modal: 'var(--sombra-modal)',
      },
      transitionTimingFunction: {
        nutria: 'cubic-bezier(.2, 0, 0, 1)',
      },
      keyframes: {
        aparecer: {
          from: { opacity: '0', transform: 'translateY(6px) scale(0.98)' },
          to: { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        'entrar-derecha': {
          from: { opacity: '0', transform: 'translateX(24px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
        fundido: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        latido: {
          '0%, 100%': { opacity: '0.35' },
          '50%': { opacity: '1' },
        },
      },
      animation: {
        aparecer: 'aparecer 200ms cubic-bezier(.2, 0, 0, 1)',
        'entrar-derecha': 'entrar-derecha 320ms cubic-bezier(.2, 0, 0, 1)',
        fundido: 'fundido 200ms ease-out',
        latido: 'latido 1.2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
