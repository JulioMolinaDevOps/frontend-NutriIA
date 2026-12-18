import { describe, expect, test } from 'vitest';
import { detectMessageActions, parseRecipeFromText } from '../src/utils/recipe-parser.js';

const RECETA = `### Bowl de quinoa con pollo

Una opción saciante para tu almuerzo.

**Ingredientes:**
- 1 taza de **quinoa** cocida
- 120 g de pechuga de pollo
- 1/2 aguacate

**Preparación:**
1. Cocina la quinoa.
2. Asa el pollo y córtalo.

**Información nutricional (por porción):**
- Calorías: 520 kcal
- Proteínas: 38 g
- Carbohidratos: 45 g
- Grasas: 18,5 g`;

describe('parser de recetas de la IA', () => {
  test('extrae nombre, macros, ingredientes y pasos sin mezclar la información nutricional', () => {
    expect(parseRecipeFromText(RECETA)).toEqual({
      name: 'Bowl de quinoa con pollo',
      calories: 520,
      proteins: 38,
      carbs: 45,
      fats: 18.5,
      ingredients: ['1 taza de quinoa cocida', '120 g de pechuga de pollo', '1/2 aguacate'],
      instructions: ['Cocina la quinoa.', 'Asa el pollo y córtalo.'],
    });
  });

  test('entiende cifras antes de la etiqueta y deja en null lo que no aparece', () => {
    const texto = 'Te propongo **Keto** o mejor **Arepa de maíz con queso**: aporta 1.050 kcal y 12 g de proteína.';
    expect(parseRecipeFromText(texto)).toEqual({
      name: 'Arepa de maíz con queso',
      calories: 1050,
      proteins: 12,
      carbs: null,
      fats: null,
      ingredients: [],
      instructions: [],
    });
  });

  test('sin nombre reconocible devuelve el nombre vacío para que la persona lo escriba', () => {
    expect(parseRecipeFromText('Bebe agua durante el día.').name).toBe('');
  });
});

describe('acciones sugeridas por mensaje', () => {
  test('una receta completa se puede guardar y registrar', () => {
    expect(detectMessageActions(RECETA)).toEqual({ recipe: true, log: true });
  });

  test('una comida con energía concreta se puede registrar aunque no sea receta', () => {
    expect(detectMessageActions('Puedes cenar **Sopa de lentejas**, unas 380 kcal.')).toEqual({ recipe: false, log: true });
  });

  test('un consejo general no ofrece acciones', () => {
    expect(detectMessageActions('Bebe agua y duerme bien.')).toEqual({ recipe: false, log: false });
  });

  test('las etiquetas en negrita y la meta diaria no se toman como comida', () => {
    const perfil = `He revisado tu perfil actual:
- **Edad**: 31 años
- **Peso actual**: 64 kg
- **Meta calórica**: 1745 kcal diarias (para pérdida de peso)`;
    expect(parseRecipeFromText(perfil)).toMatchObject({ name: '', calories: null });
    expect(detectMessageActions(perfil)).toEqual({ recipe: false, log: false });
  });
});
