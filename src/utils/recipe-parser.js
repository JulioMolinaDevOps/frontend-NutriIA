import { stripMarkdown } from './format.js';

// Lee recetas y comidas de las respuestas en markdown del asistente.
// Lo que no aparece en el texto queda en null: el formulario lo pide, no se inventa.

const DIET_WORDS = ['keto', 'vegano', 'vegana', 'vegan', 'paleo', 'ayuno', 'intermitente', 'proteico', 'proteica'];
const INGREDIENTS = /^ingredientes?\b/i;
const STEPS = /^(modo de preparaci[oó]n|preparaci[oó]n|pasos?|instrucciones|elaboraci[oó]n)\b/i;
const OTHER_SECTION = /^(informaci[oó]n nutricional|valor(es)? nutricional(es)?|aporte nutricional|macros?|notas?|consejos?|tips?|beneficios)\b/i;
const LIST_ITEM = /^\s*(?:[-*+•]|\d+[.)])\s+/;
const HEADING = /^\s{0,3}#{1,6}\s+/;
const FIELD_LABEL = /^(edad|peso|estatura|altura|imc|meta|objetivo|actividad|preferencia|nivel|sexo|g[eé]nero|condici[oó]n|alergia|recomendaci[oó]n|total|porci[oó]n|tiempo|dificultad|rinde)/i;
const NUMBER = String.raw`(\d{1,3}(?:\.\d{3})+|\d+(?:[.,]\d+)?)`;
// "1745 kcal diarias" o "115 g al día" son metas del día, no el aporte de una comida.
const DAILY = /^\s*(?:kcal|calor[ií]as|g|gramos)?\s*(?:diari[ao]s?|al d[ií]a|por d[ií]a|\/\s*d[ií]a)/i;

function toNumber(raw) {
  if (!raw) return null;
  // "1.050" es mil cincuenta (miles con punto); "18,5" es dieciocho y medio.
  const normalized = /^\d{1,3}(\.\d{3})+$/.test(raw) ? raw.replace(/\./g, '') : raw.replace(',', '.');
  const value = Number(normalized);
  return Number.isFinite(value) ? value : null;
}

/** Primera cifra que coincide con el patrón y no es una meta diaria. */
function firstAmount(text, pattern) {
  for (const match of text.matchAll(new RegExp(pattern, 'gi'))) {
    if (DAILY.test(text.slice(match.index + match[0].length))) continue;
    return toNumber(match[1]);
  }
  return null;
}

function findAmount(text, label, unit, { unitOptional = false } = {}) {
  const labelFirst = `(?:${label})[^\\d\\n]{0,24}?${NUMBER}\\s*${unitOptional ? `(?:${unit})?` : `(?:${unit})`}`;
  const numberFirst = `${NUMBER}\\s*(?:${unit})\\s*(?:de\\s+)?(?:${label})`;
  return firstAmount(text, labelFirst) ?? firstAmount(text, numberFirst);
}

function findCalories(text) {
  return (
    findAmount(text, String.raw`calor[ií]as|energ[ií]a`, 'kcal|calor[ií]as', { unitOptional: true }) ??
    firstAmount(text, `${NUMBER}\\s*(?:kcal|calor[ií]as)`)
  );
}

const cleanTitle = (value) => stripMarkdown(value).replace(/[:.]\s*$/, '').trim();

function findName(text) {
  for (const line of text.split('\n')) {
    if (!HEADING.test(line)) continue;
    const title = cleanTitle(line);
    if (title && !INGREDIENTS.test(title) && !STEPS.test(title) && !OTHER_SECTION.test(title)) return title;
  }
  for (const match of text.matchAll(/\*\*(.+?)\*\*/g)) {
    const candidate = cleanTitle(match[1]);
    // "**Edad**: 31 años" es una etiqueta de dato, no un plato; "**Arepa**: aporta…" sí es un plato.
    const after = text.slice(match.index + match[0].length).trimStart();
    if (after.startsWith(':') && (/^:\s*\d/.test(after) || FIELD_LABEL.test(candidate))) continue;
    const lower = candidate.toLowerCase();
    if (candidate.length < 3 || INGREDIENTS.test(candidate) || STEPS.test(candidate) || OTHER_SECTION.test(candidate)) continue;
    if (DIET_WORDS.some((word) => lower === word || lower.startsWith(`${word} `))) continue;
    return candidate;
  }
  return '';
}

function findSections(text) {
  const ingredients = [];
  const instructions = [];
  let section = null;
  for (const raw of text.split('\n')) {
    const plain = stripMarkdown(raw).replace(/:\s*$/, '').trim();
    if (!plain) continue;
    if (INGREDIENTS.test(plain)) section = 'ingredients';
    else if (STEPS.test(plain)) section = 'instructions';
    else if (OTHER_SECTION.test(plain) || HEADING.test(raw)) section = null;
    else if (section && LIST_ITEM.test(raw)) (section === 'ingredients' ? ingredients : instructions).push(plain);
  }
  return { ingredients, instructions };
}

export function parseRecipeFromText(text = '') {
  const source = String(text ?? '');
  return {
    name: findName(source),
    calories: findCalories(source),
    proteins: findAmount(source, String.raw`prote[ií]nas?`, 'g|gramos'),
    carbs: findAmount(source, String.raw`carbohidratos?|hidratos de carbono|carbs?`, 'g|gramos'),
    fats: findAmount(source, String.raw`grasas?|l[ií]pidos`, 'g|gramos'),
    ...findSections(source),
  };
}

/** Qué se puede hacer con una respuesta: guardarla como receta o registrarla en el diario. */
export function detectMessageActions(text = '') {
  const parsed = parseRecipeFromText(text);
  const recipe = parsed.ingredients.length > 0 && parsed.instructions.length > 0;
  return { recipe, log: recipe || (parsed.calories !== null && parsed.name !== '') };
}
