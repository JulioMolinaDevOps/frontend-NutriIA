// Formato de cifras y fechas en español de Colombia: punto de miles, coma decimal.
const LOCALE = 'es-CO';
const numberFormats = new Map();

const numberFormat = (decimals) => {
  if (!numberFormats.has(decimals)) {
    numberFormats.set(
      decimals,
      new Intl.NumberFormat(LOCALE, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
        useGrouping: 'always',
      })
    );
  }
  return numberFormats.get(decimals);
};

export function formatNumber(value, { decimals = 0 } = {}) {
  const number = Number(value);
  return numberFormat(decimals).format(Number.isFinite(number) ? number : 0);
}

export const formatKcal = (value) => `${formatNumber(value)} kcal`;
export const formatGrams = (value) => `${formatNumber(value)} g`;
export const formatMl = (value) => `${formatNumber(value)} ml`;
export const formatKg = (value) => `${formatNumber(value, { decimals: 1 })} kg`;
export const formatPercent = (value) => `${formatNumber(value)} %`;

const stripDots = (text) => text.replace(/\./g, '');

const weekdayLong = new Intl.DateTimeFormat(LOCALE, { weekday: 'long' });
const weekdayShort = new Intl.DateTimeFormat(LOCALE, { weekday: 'short' });
const monthLong = new Intl.DateTimeFormat(LOCALE, { month: 'long' });
const monthShort = new Intl.DateTimeFormat(LOCALE, { month: 'short' });
const timeFormat = new Intl.DateTimeFormat(LOCALE, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

const toDate = (value) => (value instanceof Date ? value : new Date(value));

/** "viernes 9 de octubre" */
export function formatDayLabel(value) {
  const date = toDate(value);
  return `${weekdayLong.format(date)} ${date.getDate()} de ${monthLong.format(date)}`;
}

/** "vie" */
export const formatShortDay = (value) => stripDots(weekdayShort.format(toDate(value)));

/** "9 oct" */
export const formatShortDate = (value) => {
  const date = toDate(value);
  return `${date.getDate()} ${stripDots(monthShort.format(date))}`;
};

/** "07:40" */
export const formatTime = (value) => timeFormat.format(toDate(value));

export const capitalize = (text = '') => (text ? text.charAt(0).toUpperCase() + text.slice(1) : '');

export const isSameDay = (a, b) => toDate(a).toDateString() === toDate(b).toDateString();

export function greetingFor(date = new Date()) {
  const hour = toDate(date).getHours();
  if (hour < 12) return 'Buenos días';
  if (hour < 19) return 'Buenas tardes';
  return 'Buenas noches';
}

export function initials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'N';
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
}

/** Texto plano a partir de markdown simple (ingredientes y pasos que redacta la IA). */
export function stripMarkdown(text = '') {
  return String(text ?? '')
    .replace(/^\s{0,3}#{1,6}\s+/, '')
    .replace(/^\s*(?:[-*+]|\d+[.)])\s+/, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/(\*\*|__|\*|_|`)(.+?)\1/g, '$2')
    .replace(/`/g, '')
    .trim();
}
