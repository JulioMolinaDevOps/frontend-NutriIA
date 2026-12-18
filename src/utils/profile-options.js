// Opciones del perfil clínico (registro, perfil y plan). `key` es el valor que guarda el backend.

export const PREFERENCES = [
  { key: 'ninguna', label: 'Ninguna' },
  { key: 'vegano', label: 'Vegana' },
  { key: 'vegetariano', label: 'Vegetariana' },
  { key: 'keto', label: 'Keto' },
  { key: 'sin gluten', label: 'Sin gluten' },
  { key: 'sin lactosa', label: 'Sin lactosa' },
  { key: 'cardio', label: 'Cardiosaludable' },
];

export const MICRONUTRIENTS = [
  { key: 'vitamina a', label: 'Vitamina A', hint: 'Salud ocular y de tejidos' },
  { key: 'vitamina d', label: 'Vitamina D', hint: 'Huesos y defensas' },
  { key: 'vitamina b12', label: 'Vitamina B12', hint: 'Sistema nervioso y sangre' },
  { key: 'hierro', label: 'Hierro', hint: 'Energía y oxigenación' },
  { key: 'yodo', label: 'Yodo', hint: 'Función tiroidea' },
  { key: 'zinc', label: 'Zinc', hint: 'Defensas y cicatrización' },
];

export const CONDITIONS = [
  { key: 'diabetes tipo 1', label: 'Diabetes tipo 1' },
  { key: 'diabetes tipo 2', label: 'Diabetes tipo 2' },
  { key: 'prediabetes', label: 'Prediabetes' },
  { key: 'hipertension', label: 'Hipertensión' },
  { key: 'hipotiroidismo', label: 'Hipotiroidismo' },
  { key: 'hipertiroidismo', label: 'Hipertiroidismo' },
  { key: 'colesterol alto', label: 'Colesterol alto' },
  { key: 'trigliceridos altos', label: 'Triglicéridos altos' },
  { key: 'anemia', label: 'Anemia' },
  { key: 'globulos blancos bajos', label: 'Glóbulos blancos bajos' },
  { key: 'intolerancia a la lactosa', label: 'Intolerancia a la lactosa' },
  { key: 'celiaquia', label: 'Celiaquía' },
  { key: 'intolerancia al gluten', label: 'Intolerancia al gluten' },
  { key: 'sindrome intestino irritable', label: 'Colon irritable' },
  { key: 'gastritis o reflujo', label: 'Gastritis o reflujo' },
  { key: 'enfermedad renal', label: 'Enfermedad renal' },
  { key: 'higado graso', label: 'Hígado graso' },
  { key: 'sindrome de ovario poliquistico', label: 'Ovario poliquístico (SOP)' },
  { key: 'alergia alimentaria', label: 'Alergia alimentaria' },
  { key: 'asma', label: 'Asma' },
  { key: 'gota', label: 'Gota' },
  { key: 'obesidad', label: 'Obesidad' },
  { key: 'sobrepeso', label: 'Sobrepeso' },
  { key: 'deficiencia de vitamina b12', label: 'Vitamina B12 baja' },
  { key: 'deficiencia de hierro', label: 'Hierro bajo' },
  { key: 'trastorno de la alimentacion', label: 'Trastorno de la conducta alimentaria' },
  { key: 'anorexia', label: 'Anorexia' },
  { key: 'bulimia', label: 'Bulimia' },
  { key: 'trastorno por atracon', label: 'Trastorno por atracón' },
];

/** Etiqueta legible de una opción; si la clave no está en la lista, la devuelve con mayúscula inicial. */
export function optionLabel(options, key) {
  if (!key) return '';
  const match = options.find((option) => option.key === String(key).toLowerCase());
  if (match) return match.label;
  const text = String(key);
  return text.charAt(0).toUpperCase() + text.slice(1);
}
