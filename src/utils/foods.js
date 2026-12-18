// Iconos por alimento y momentos del día. Devuelve nombres de iconos de Lucide;
// el componente FoodIcon los traduce a componentes.

const FOOD_RULES = [
  [['huevo', 'pericos', 'omelet', 'egg'], 'Egg'],
  [['café', 'cafe', 'tinto', 'coffee', 'capuchino'], 'Coffee'],
  [['salmón', 'salmon', 'pescado', 'atún', 'atun', 'tilapia', 'merluza', 'trucha', 'fish', 'ceviche'], 'Fish'],
  [['pollo', 'pechuga', 'pavo', 'chicken'], 'Drumstick'],
  [['carne', 'res', 'filete', 'lomo', 'cerdo', 'steak', 'hamburguesa'], 'Beef'],
  [['jamón', 'jamon', 'tocino'], 'Ham'],
  [['sopa', 'caldo', 'sancocho', 'ajiaco', 'crema de', 'lentejas', 'frijoles'], 'Soup'],
  [['ensalada', 'bowl', 'lechuga', 'salad'], 'Salad'],
  [['leche', 'yogur', 'kéfir', 'kefir', 'queso', 'milk'], 'Milk'],
  [['arepa', 'pan', 'tostada', 'croissant', 'bread', 'galleta'], 'Croissant'],
  [['arroz', 'quinoa', 'quinua', 'avena', 'granola', 'cereal', 'pasta', 'rice', 'oats'], 'Wheat'],
  [['plátano', 'platano', 'banano', 'banana', 'guineo', 'patacón', 'patacon'], 'Banana'],
  [['manzana', 'fresa', 'fruta', 'pera', 'mango', 'papaya', 'apple'], 'Apple'],
  [['uva', 'mora', 'arándano', 'arandano'], 'Grape'],
  [['naranja', 'limón', 'limon', 'mandarina', 'cítric', 'citric'], 'Citrus'],
  [['zanahoria', 'verdura', 'brócoli', 'brocoli', 'espinaca', 'vegetal', 'calabacín', 'calabacin'], 'Carrot'],
  [['maní', 'mani', 'nuez', 'nueces', 'almendra', 'semilla'], 'Nut'],
  [['pizza'], 'Pizza'],
  [['sándwich', 'sandwich', 'sanduche'], 'Sandwich'],
  [['torta', 'pastel', 'postre', 'brownie'], 'CakeSlice'],
  [['gaseosa', 'jugo', 'refresco', 'soda'], 'CupSoda'],
];

export function getFoodIconName(name = '') {
  const text = String(name).toLowerCase();
  for (const [keywords, icon] of FOOD_RULES) {
    if (keywords.some((keyword) => text.includes(keyword))) return icon;
  }
  return 'UtensilsCrossed';
}

export const MOMENTS = {
  desayuno: { id: 'desayuno', label: 'Desayuno', icon: 'Sunrise' },
  almuerzo: { id: 'almuerzo', label: 'Almuerzo', icon: 'Sun' },
  snack: { id: 'snack', label: 'Snack', icon: 'Apple' },
  cena: { id: 'cena', label: 'Cena', icon: 'Moon' },
};

// Orden cronológico del día: el snack suele ir entre el almuerzo y la cena.
export const MOMENT_ORDER = ['desayuno', 'almuerzo', 'snack', 'cena'];

export function getMoment(type = '') {
  return MOMENTS[String(type).toLowerCase()] ?? MOMENTS.snack;
}

export function groupMealsByMoment(meals = []) {
  const groups = Object.fromEntries(MOMENT_ORDER.map((id) => [id, []]));
  for (const meal of meals) {
    groups[getMoment(meal.type).id].push(meal);
  }
  return groups;
}

export function suggestMomentForHour(hour = new Date().getHours()) {
  if (hour < 11) return 'desayuno';
  if (hour < 15) return 'almuerzo';
  if (hour < 18) return 'snack';
  return 'cena';
}
