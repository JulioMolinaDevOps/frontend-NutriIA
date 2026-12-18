import { Link } from 'react-router-dom';
import { cn } from '../../utils/cn';

/** Logotipo tipográfico: "NutrAI" en Archivo 600 y punto lima. */
export function Wordmark({ to = '/', size = 'md', compact = false, className, onClick }) {
  const text = size === 'sm' ? 'text-[20px] leading-7' : size === 'lg' ? 'text-[28px] leading-9' : 'text-[24px] leading-8';
  return (
    <Link
      to={to}
      onClick={onClick}
      aria-label="NutrAI, ir al inicio"
      className={cn('inline-flex items-center gap-1.5 rounded-icono font-display font-semibold tracking-[-0.02em]', text, className)}
    >
      {!compact && <span>NutrAI</span>}
      {compact && <span className="font-display text-[22px] font-semibold">N</span>}
      <span aria-hidden="true" className="mt-1 size-2 rounded-full bg-lima" />
    </Link>
  );
}
