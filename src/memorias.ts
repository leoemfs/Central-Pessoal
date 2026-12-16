/**
 * M69 Memórias (parte 1): regras puras da tela Diário › Memórias.
 * Marco (tempo de Diário ou número de registros) e "Uma lembrança boa" (registros de dias Ótimos).
 * O "Neste dia" continua em `journal.ts` (`memories`).
 */
import type { JournalEntry, MoodEntry } from './types.ts';
import { entryDay, writtenDays } from './journal.ts';
import { addDays, addMonths, daysInMonth, pad } from './utils.ts';

/** Marcos de tempo, em meses desde o primeiro registro. */
export const TIME_MARKS = [1, 6, 12, 24, 36, 48, 60] as const;
/** Marcos de quantidade de registros. */
export const COUNT_MARKS = [10, 50, 100, 250, 500, 1000] as const;
/** Por quantos dias o marco fica à mostra depois de alcançado. */
export const MARK_DAYS = 30;

export interface Milestone {
  /** "1 ano de Diário", "100 registros". */
  title: string;
  /** Dia (AAAA-MM-DD) em que o marco foi alcançado. */
  day: string;
  /** Dias com pelo menos um registro. */
  written: number;
  /** Primeiro registro (o mais antigo). */
  first: Pick<JournalEntry, 'id' | 'createdAt'>;
}

/** Mesmo dia, `n` meses depois; se o mês não tem esse dia, o último dia do mês. */
export function monthsAfter(day: string, n: number): string {
  const m = addMonths(day.slice(0, 7), n);
  return `${m}-${pad(Math.min(Number(day.slice(8)), daysInMonth(m)))}`;
}

export function timeLabel(months: number): string {
  if (months < 12) return months === 1 ? '1 mês de Diário' : `${months} meses de Diário`;
  const y = months / 12;
  return y === 1 ? '1 ano de Diário' : `${y} anos de Diário`;
}

/**
 * Marco mais recente alcançado nos últimos `MARK_DAYS` dias (hoje incluído); null se não há.
 * Empate no mesmo dia: o de tempo vem antes.
 */
export function milestone<T extends Pick<JournalEntry, 'id' | 'createdAt'>>(entries: T[], today: string): Milestone | null {
  const list = entries.filter((e) => entryDay(e) <= today).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  if (!list.length) return null;
  const first = list[0];
  const start = entryDay(first);
  const from = addDays(today, -(MARK_DAYS - 1));
  const found: { title: string; day: string }[] = [];
  for (const m of TIME_MARKS) {
    const day = monthsAfter(start, m);
    if (day >= from && day <= today) found.push({ title: timeLabel(m), day });
  }
  for (const n of COUNT_MARKS) {
    if (list.length < n) break;
    const day = entryDay(list[n - 1]);
    if (day >= from) found.push({ title: `${n} registros`, day });
  }
  if (!found.length) return null;
  // Mais recente primeiro; no mesmo dia, mantém a ordem (tempo antes de quantidade).
  const best = found.reduce((a, b) => (b.day > a.day ? b : a));
  return { ...best, written: writtenDays(list).size, first };
}

/** Registros de dias marcados como Ótimo no Humor (mais antigos primeiro). Hoje fica de fora. */
export function goodEntries<T extends Pick<JournalEntry, 'createdAt'>>(entries: T[], moods: Record<string, Pick<MoodEntry, 'v'>>, today: string): T[] {
  return entries
    .filter((e) => {
      const d = entryDay(e);
      return d < today && moods[d]?.v === 5;
    })
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

/** Escolhe uma lembrança: `seed` muda a cada "Outra"; evita repetir a anterior (`not`) quando há mais de uma. */
export function pickMemory<T extends { id: string }>(list: T[], seed: number, not?: string): T | null {
  if (!list.length) return null;
  const pool = list.length > 1 && not ? list.filter((e) => e.id !== not) : list;
  const n = Math.abs(Math.floor(seed)) % pool.length;
  return pool[n];
}
