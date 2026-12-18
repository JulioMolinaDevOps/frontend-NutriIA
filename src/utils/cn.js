/** Une clases de Tailwind ignorando valores vacíos. */
export const cn = (...classes) => classes.flat().filter(Boolean).join(' ');
