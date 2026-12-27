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

export const emptyCrescer = (): CrescerState => ({ saved: {}, read: {}, days: {} });

/** Só ids de textos que existem, com data ('' = desmarcado); o resto é ignorado. */
export function normalizeCrescer(x: unknown): CrescerState {
  const rec = (v: unknown): Record<string, unknown> => (typeof v === 'object' && v !== null && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
  const dates = (v: unknown) =>
    Object.fromEntries(Object.entries(rec(v)).filter((e): e is [string, string] => BY_ID.has(e[0]) && typeof e[1] === 'string' && /^(\d{4}-\d{2}-\d{2})?$/.test(e[1])));
  const read = dates(rec(x).read);
  // Antes do N20C não havia `days`: quem leu o texto do dia no próprio dia não perde o ponto.
  const days =
    rec(x).days === undefined
      ? Object.fromEntries(Object.entries(read).filter(([id, day]) => day && textOfDay(day).id === id).map(([id, day]) => [day, id]))
      : Object.fromEntries(
          Object.entries(rec(rec(x).days)).filter((e): e is [string, string] => /^\d{4}-\d{2}-\d{2}$/.test(e[0]) && typeof e[1] === 'string' && (e[1] === '' || BY_ID.has(e[1]))),
        );
  return { saved: dates(rec(x).saved), read, days };
}

/** Todos os textos alternando os temas: 1º de cada tema, depois o 2º de cada, e assim por diante. */
export const DAILY_ORDER: Texto[] = (() => {
  const byTheme = TEMAS.map((t) => TEXTOS.filter((x) => x.tema === t.id));
  const out: Texto[] = [];
  for (let i = 0; i < Math.max(...byTheme.map((l) => l.length)); i++) for (const l of byTheme) if (l[i]) out.push(l[i]);
  return out;
})();

/**
 * Acerto da roda quando entram textos novos: sem ele, o texto do dia pularia e repetiria os recentes.
 * Com 34 textos (27/12), 18 mantém a mesma ordem de antes, e os 4 novos vêm logo depois dos 30 primeiros.
 * Leva nova: escolher o número em que o texto de hoje continua o mesmo.
 */
const DAY_SHIFT = 18;

/** O texto do dia: calculado pela data (igual em todos os aparelhos); só repete depois de passar por todos. */
export function textOfDay(today: string): Texto {
  const [y, m, d] = today.split('-').map(Number);
  const n = Math.round(Date.UTC(y, m - 1, d) / 86400000) + DAY_SHIFT;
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

/** O texto do dia já foi lido hoje? (Lido em outro dia não conta: dá para ler de novo quando ele volta.) */
export const readToday = (c: CrescerState, today: string): boolean => !!c.days[today];

/** O botão do fim do texto está marcado? O texto do dia olha só para hoje; os outros, se já foram lidos. */
export const readMarked = (c: CrescerState, id: string, today: string): boolean => (id === textOfDay(today).id ? readToday(c, today) : isRead(c, id));

/** Marca ou desmarca como lido. No texto do dia, guarda também o dia (vale SAB na Jornada). */
export function toggleRead(d: AppData, id: string, today: string): AppData {
  if (id !== textOfDay(today).id) return toggle(d, 'read', id, today);
  const on = !readToday(d.crescer, today);
  return { ...d, crescer: { ...d.crescer, read: { ...d.crescer.read, [id]: on ? today : '' }, days: { ...d.crescer.days, [today]: on ? id : '' } } };
}

/** N20C: dias, entre `from` e `to`, em que o texto do dia foi lido (Jornada: +1 de SAB cada). */
export const readDays = (c: CrescerState | undefined, from: string, to: string): number =>
  Object.entries(c?.days ?? {}).filter(([day, id]) => id && day >= from && day <= to).length;

/** Aviso no fim do texto, conforme o tema. */
export function careNote(tema: TemaId): string | null {
  if (tema === 'dinheiro') return 'Educação financeira geral. Não é indicação de investimento.';
  if (tema === 'mente' || tema === 'autocuidado') return 'Este texto não substitui um profissional de saúde. Se estiver pesado, procure ajuda; o CVV atende de graça, 24 horas, no telefone 188.';
  return null;
}
