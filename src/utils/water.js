// Historial de hidratación por día en localStorage (el backend no guarda el agua).
const PREFIX = 'nutriai_water_';

const pad = (value) => String(value).padStart(2, '0');

export const dateKey = (date = new Date()) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/** Inversa de dateKey: lee AAAA-MM-DD como fecha local (new Date('AAAA-MM-DD') la toma en UTC). */
export function parseDateKey(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value ?? ''));
  if (!match) return null;
  const [year, month, day] = match.slice(1).map(Number);
  const date = new Date(year, month - 1, day);
  return date.getMonth() === month - 1 && date.getDate() === day ? date : null;
}

const safeGet = (key) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

const safeSet = (key, value) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Sin almacenamiento disponible: el valor vive solo en memoria.
  }
};

export function getWaterForDate(date = new Date()) {
  const raw = safeGet(PREFIX + dateKey(date));
  if (raw === null) return null;
  const value = parseInt(raw, 10);
  return Number.isFinite(value) ? value : null;
}

export function recordWaterForDate(date = new Date(), ml = 0) {
  safeSet(PREFIX + dateKey(date), String(Math.max(0, Math.round(ml))));
}

/** Últimos `days` días, del más antiguo al más reciente; ml es null si ese día no se registró. */
export function getWaterHistory(days = 7, end = new Date()) {
  const history = [];
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const date = new Date(end.getFullYear(), end.getMonth(), end.getDate() - offset);
    history.push({ date, key: dateKey(date), ml: getWaterForDate(date) });
  }
  return history;
}
