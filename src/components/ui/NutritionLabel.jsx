import { cn } from '../../utils/cn';
import { MacroDot } from './Badge';

/**
 * Etiqueta nutricional: regla superior gruesa, filas con reglas finas y columna de % de la meta.
 * rows: [{ key, label, value, percent, macro, emphasis, over }]
 */
export function NutritionLabel({ title = 'Información nutricional', titleId, rows, footnote, percentLabel = '% meta', className, compact = false }) {
  return (
    <figure className={cn('m-0', className)}>
      <div className="flex items-baseline justify-between gap-3 pb-2">
        <figcaption id={titleId} className={cn('font-display font-semibold', compact ? 'text-titulo-3' : 'text-titulo-2')}>
          {title}
        </figcaption>
        {percentLabel && <span className="etiqueta text-tinta-3">{percentLabel}</span>}
      </div>
      <div className="h-2 bg-tinta" aria-hidden="true" />
      <table className="w-full border-collapse text-cuerpo">
        <tbody>
          {rows.map((row, index) => {
            const last = index === rows.length - 1;
            return (
              <tr
                key={row.key}
                className={cn(
                  row.emphasis ? 'border-b border-linea-fuerte' : !last && 'border-b border-linea'
                )}
              >
                <th scope="row" className={cn('py-2 text-left font-normal', row.emphasis && 'py-2.5 font-bold')}>
                  <span className="inline-flex items-center gap-2.5">
                    {row.macro && <MacroDot macro={row.macro} />}
                    {row.label}
                  </span>
                </th>
                <td className="py-2 text-right font-mono text-cifra">{row.value}</td>
                {row.percent !== undefined && (
                  <td
                    className={cn(
                      'w-16 py-2 text-right font-mono text-cifra',
                      row.emphasis && 'font-semibold',
                      row.over && 'font-bold text-peligro'
                    )}
                  >
                    {row.percent === null ? '—' : `${row.percent} %`}
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="h-1 bg-tinta" aria-hidden="true" />
      {footnote && <p className="mt-2.5 text-cuerpo-sm text-tinta-3">{footnote}</p>}
    </figure>
  );
}

/**
 * Sello octogonal de advertencia (ALTO EN …), inspirado en el etiquetado frontal.
 * Solo para excesos reales; máximo dos por vista.
 */
export function Seal({ top, bottom, size = 76, className }) {
  const inner = size - 8;
  const core = size - 12;
  // Ajusta la letra para que la palabra más larga ("CARBOHIDRATOS") quepa en el octágono.
  const fit = (text, base) => Math.min(base, (core * 0.84) / (Math.max(text?.length ?? 1, 1) * 0.6));
  return (
    <div
      role="img"
      aria-label={`Sello de advertencia: ${top} ${bottom}`.toLowerCase()}
      className={cn('sello flex shrink-0 items-center justify-center bg-sello', className)}
      style={{ width: size, height: size }}
    >
      <div className="sello flex items-center justify-center bg-sobre-sello" style={{ width: inner, height: inner }}>
        <div
          className="sello flex flex-col items-center justify-center bg-sello text-center font-display text-sobre-sello"
          style={{ width: core, height: core }}
        >
          <span className="font-bold leading-none" style={{ fontSize: fit(top, size * 0.12) }}>
            {top}
          </span>
          <span className="mt-0.5 font-extrabold leading-none" style={{ fontSize: fit(bottom, size * 0.145) }}>
            {bottom}
          </span>
        </div>
      </div>
    </div>
  );
}
