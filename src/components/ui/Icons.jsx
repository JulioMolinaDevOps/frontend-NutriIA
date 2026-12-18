import {
  Apple, Banana, Beef, CakeSlice, Carrot, Citrus, Coffee, Croissant, CupSoda, Drumstick, Egg, Fish, Grape, Ham,
  Milk, Moon, Nut, Pizza, Salad, Sandwich, Soup, Sun, Sunrise, UtensilsCrossed, Wheat,
} from 'lucide-react';
import { getFoodIconName, getMoment } from '../../utils/foods';
import { initials } from '../../utils/format';
import { cn } from '../../utils/cn';

const ICONS = {
  Apple, Banana, Beef, CakeSlice, Carrot, Citrus, Coffee, Croissant, CupSoda, Drumstick, Egg, Fish, Grape, Ham,
  Milk, Moon, Nut, Pizza, Salad, Sandwich, Soup, Sun, Sunrise, UtensilsCrossed, Wheat,
};

/** Icono del alimento deducido por su nombre (sin emoji). */
export function FoodIcon({ name, size = 16, className }) {
  const Icon = ICONS[getFoodIconName(name)] ?? UtensilsCrossed;
  return <Icon size={size} strokeWidth={1.75} aria-hidden="true" className={className} />;
}

/** Icono del momento del día: Sunrise, Sun, Apple, Moon. */
export function MomentIcon({ moment, size = 18, className }) {
  const Icon = ICONS[getMoment(moment).icon] ?? UtensilsCrossed;
  return <Icon size={size} strokeWidth={1.75} aria-hidden="true" className={className} />;
}

/** Tile cuadrado con el icono del alimento. */
export function FoodTile({ name, className }) {
  return (
    <span aria-hidden="true" className={cn('flex size-8 shrink-0 items-center justify-center rounded-icono border border-linea text-tinta-3', className)}>
      <FoodIcon name={name} size={15} />
    </span>
  );
}

const AVATAR_TONES = {
  lima: 'bg-lima text-sobre-lima',
  salvia: 'bg-salvia text-marca',
  bosque: 'bg-bosque text-sobre-bosque',
};

/** Avatar con iniciales. */
export function Avatar({ name, size = 38, tone = 'salvia', className }) {
  return (
    <span
      aria-hidden="true"
      className={cn('inline-flex shrink-0 items-center justify-center rounded-full font-semibold', AVATAR_TONES[tone], className)}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }}
    >
      {initials(name)}
    </span>
  );
}
