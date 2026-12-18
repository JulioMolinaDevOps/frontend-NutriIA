import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button, Chip, Input } from '../../../components/ui';

const MAX_LENGTH = 50;

/** Lista editable de etiquetas: Enter o "Añadir" agrega; cada etiqueta se quita con su botón. */
export function TagEditor({ id, label, hint, tags, onChange, tone = 'neutral', placeholder, suggestions = [], max = 20 }) {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const pending = suggestions.filter((item) => !tags.some((tag) => tag.toLowerCase() === item.toLowerCase())).slice(0, 6);

  const add = (raw) => {
    const tag = raw.trim();
    if (!tag) return;
    if (tag.length > MAX_LENGTH) return setError(`Cada etiqueta admite hasta ${MAX_LENGTH} caracteres.`);
    if (tags.length >= max) return setError(`Puedes guardar hasta ${max} etiquetas.`);
    if (tags.some((item) => item.toLowerCase() === tag.toLowerCase())) return setError('Esa etiqueta ya está en la lista.');
    onChange([...tags, tag]);
    setValue('');
    setError('');
  };

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-end gap-2">
        <Input
          id={id}
          label={label}
          hint={hint}
          error={error}
          className="flex-1"
          value={value}
          maxLength={MAX_LENGTH}
          placeholder={placeholder}
          onChange={(event) => {
            setValue(event.target.value);
            if (error) setError('');
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              add(value);
            }
          }}
        />
        <Button variant="secondary" icon={Plus} onClick={() => add(value)} className={error || hint ? 'mb-6' : ''} aria-label={`Añadir a ${label}`}>
          Añadir
        </Button>
      </div>
      {tags.length > 0 && (
        <ul className="flex flex-wrap gap-1.5" aria-label={label}>
          {tags.map((tag) => (
            <li key={tag}>
              <Chip tone={tone} onRemove={() => onChange(tags.filter((item) => item !== tag))} removeLabel={`Quitar ${tag}`}>
                {tag}
              </Chip>
            </li>
          ))}
        </ul>
      )}
      {pending.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-cifra-sm text-tinta-3">Sugerencias:</span>
          {pending.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => add(item)}
              className="rounded-full border border-dashed border-linea-fuerte px-2.5 py-1 text-cifra-sm font-medium text-tinta-2 hover:border-tinta-2 hover:text-tinta"
            >
              + {item}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
