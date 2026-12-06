/** M51: cores das notas e dos registros do Diário. Arquivo à parte (sem dependências) para o `sanitize.ts`. */
/** Cores das notas e dos registros do Diário (id guardado; '' = sem cor). O tom vem do CSS (`.nc-<id>`). */
export const NOTE_COLORS: { id: string; name: string }[] = [
  { id: 'vinho', name: 'Vinho' },
  { id: 'telha', name: 'Telha' },
  { id: 'mostarda', name: 'Mostarda' },
  { id: 'musgo', name: 'Musgo' },
  { id: 'petroleo', name: 'Petróleo' },
  { id: 'mar', name: 'Mar' },
  { id: 'ameixa', name: 'Ameixa' },
  { id: 'areia', name: 'Areia' },
];
export const fixColor = (x: unknown): string => (typeof x === 'string' && NOTE_COLORS.some((c) => c.id === x) ? x : '');

