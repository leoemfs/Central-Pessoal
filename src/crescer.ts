/**
 * N20A: regras do Crescer (cartão do dia, salvos e lidos). Os textos ficam em `crescerTextos.ts`; aqui, só ids e datas.
 */
import { TEXTOS, type TemaId, type Texto } from './crescerTextos.ts';
import type { AppData, CrescerState } from './types.ts';

export const TEMAS: { id: TemaId; label: string }[] = [
  { id: 'foco', label: 'Foco' },
  { id: 'rotina', label: 'Rotina' },
  { id: 'mente', label: 'Mente' },
  { id: 'autocuidado', label: 'Autocuidado' },
  { id: 'dinheiro', label: 'Dinheiro' },
];
export const temaLabel = (id: TemaId): string => TEMAS.find((t) => t.id === id)!.label;

const BY_ID = new Map(TEXTOS.map((t) => [t.id, t]));
export const textoById = (id: string): Texto | null => BY_ID.get(id) ?? null;

export const emptyCrescer = (): CrescerState => ({ saved: {}, read: {} });

/** Só ids de textos que existem, com data ('' = desmarcado); o resto é ignorado. */
export function normalizeCrescer(x: unknown): CrescerState {
  const rec = (v: unknown): Record<string, unknown> => (typeof v === 'object' && v !== null && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
  const dates = (v: unknown) =>
    Object.fromEntries(Object.entries(rec(v)).filter((e): e is [string, string] => BY_ID.has(e[0]) && typeof e[1] === 'string' && /^(\d{4}-\d{2}-\d{2})?$/.test(e[1])));
  return { saved: dates(rec(x).saved), read: dates(rec(x).read) };
}

/** Todos os textos alternando os temas: 1º de cada tema, depois o 2º de cada, e assim por diante. */
export const DAILY_ORDER: Texto[] = (() => {
  const byTheme = TEMAS.map((t) => TEXTOS.filter((x) => x.tema === t.id));
  const out: Texto[] = [];
  for (let i = 0; i < Math.max(...byTheme.map((l) => l.length)); i++) for (const l of byTheme) if (l[i]) out.push(l[i]);
  return out;
})();

/** O texto do dia: calculado pela data (igual em todos os aparelhos); só repete depois de passar por todos. */
export function textOfDay(today: string): Texto {
  const [y, m, d] = today.split('-').map(Number);
  const n = Math.round(Date.UTC(y, m - 1, d) / 86400000);
  return DAILY_ORDER[((n % DAILY_ORDER.length) + DAILY_ORDER.length) % DAILY_ORDER.length];
}

export const wordCount = (t: Texto): number => [t.abertura, ...t.corpo, t.hoje].join(' ').split(/\s+/).filter(Boolean).length;
/** Minutos de leitura (180 palavras por minuto, pelo menos 1). */
export const readMinutes = (t: Texto): number => Math.max(1, Math.round(wordCount(t) / 180));

export const isSaved = (c: CrescerState, id: string): boolean => !!c.saved[id];
export const isRead = (c: CrescerState, id: string): boolean => !!c.read[id];

/**
 * Marca ou desmarca. Desmarcar guarda '' em vez de apagar: na sincronização, a junção soma as chaves dos
 * dois aparelhos, e uma chave apagada voltaria sozinha.
 */
function toggle(d: AppData, key: 'saved' | 'read', id: string, today: string): AppData {
  if (!BY_ID.has(id)) return d;
  return { ...d, crescer: { ...d.crescer, [key]: { ...d.crescer[key], [id]: d.crescer[key][id] ? '' : today } } };
}
export const toggleSaved = (d: AppData, id: string, today: string): AppData => toggle(d, 'saved', id, today);
export const toggleRead = (d: AppData, id: string, today: string): AppData => toggle(d, 'read', id, today);

/** Aviso no fim do texto, conforme o tema. */
export function careNote(tema: TemaId): string | null {
  if (tema === 'dinheiro') return 'Educação financeira geral. Não é indicação de investimento.';
  if (tema === 'mente' || tema === 'autocuidado') return 'Este texto não substitui um profissional de saúde. Se estiver pesado, procure ajuda; o CVV atende de graça, 24 horas, no telefone 188.';
  return null;
}
