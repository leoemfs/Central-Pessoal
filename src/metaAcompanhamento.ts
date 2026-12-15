/**
 * N13 Metamorfose, pacote 3: acompanhamento. Regras puras, sem interface.
 * - Bloco da Metamorfose na Revisão semanal que já existe (só com a edição Ativa, compromisso assinado):
 *   hábitos da Metamorfose na semana (dá para deixar ir), sono e água da semana.
 * - Marcos no sino a cada 3 meses (3, 6 e 9): relembram o compromisso; o de 6 meses é a revisão mais funda.
 * Nada vira cobrança: os avisos ficam 14 dias e somem ao abrir ou dispensar.
 */
import type { AppData, Habit, Metamorfose } from './types.ts';
import { currentEdition } from './metamorfose.ts';
import { isArchived } from './habits.ts';
import { sleepMinutes, waterMet } from './saude.ts';
import { addDays, addMonths } from './utils.ts';

/** A edição Ativa (compromisso assinado), se houver. Só ela mostra o bloco e os marcos. */
export function activeEdition(d: Pick<AppData, 'metamorfoses'>): Metamorfose | undefined {
  const ed = currentEdition(d);
  return ed?.status === 'ativa' && ed.commitment ? ed : undefined;
}

/** Hábitos da Metamorfose ainda ativos: os criados no aceite e os atuais escolhidos para "Integrar". */
export function metaHabits(d: Pick<AppData, 'habits'>, ed: Metamorfose, today: string): Habit[] {
  const p = ed.proposal;
  if (!p) return [];
  const ids = new Set([...p.created, ...Object.entries(p.choices).filter(([, c]) => c === 'integrar').map(([id]) => id), ...(ed.monthly ?? []).map((m) => m.createdId)]);
  return d.habits.filter((h) => ids.has(h.id) && !isArchived(h, today));
}

export interface MetaWeek {
  /** Noites registradas e média (minutos); null = nenhuma noite. */
  nights: number;
  sleepAvg: number | null;
  /** Dias com a meta de água batida e dias que já passaram. */
  waterDays: number;
  days: number;
}

/** Sono e água da semana (de `start` até o fim da semana ou hoje, o que vier antes). */
export function metaWeek(d: Pick<AppData, 'health' | 'habits'>, start: string, today: string): MetaWeek {
  const end = addDays(start, 6);
  const last = end < today ? end : today;
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i)).filter((x) => x <= last);
  const nights = days.map((x) => d.health?.sleep[x]).filter((e): e is NonNullable<typeof e> => !!e && !!e.bed && !!e.wake);
  const sleepAvg = nights.length ? Math.round(nights.reduce((s, e) => s + sleepMinutes(e), 0) / nights.length) : null;
  const waterDays = d.health ? days.filter((x) => waterMet(d, x)).length : 0;
  return { nights: nights.length, sleepAvg, waterDays, days: days.length };
}

export interface MetaMark {
  months: 3 | 6 | 9;
  /** Dia do marco (AAAA-MM-DD). */
  date: string;
  year: number;
}

/** Dias que o aviso do marco fica no sino. */
export const MARK_DAYS = 14;

/** Começo da contagem: a primeira assinatura, mas nunca antes de 1º de janeiro do ano da edição. */
export function markAnchor(ed: Metamorfose): string | null {
  const c = ed.commitment;
  if (!c) return null;
  const first = c.past[0]?.signedAt ?? c.signedAt;
  const jan = `${ed.year}-01-01`;
  return first > jan ? first : jan;
}

/** Os marcos da edição (3, 6 e 9 meses depois do começo da contagem). */
export function marks(ed: Metamorfose): MetaMark[] {
  const a = markAnchor(ed);
  if (!a) return [];
  const day = Math.min(Number(a.slice(8, 10)), 28);
  return ([3, 6, 9] as const).map((months) => ({ months, date: `${addMonths(a.slice(0, 7), months)}-${String(day).padStart(2, '0')}`, year: ed.year }));
}

/** O marco à mostra hoje (nos 14 dias depois do dia dele), com a chave Eventos especiais ligada. */
export function markFor(d: Pick<AppData, 'metamorfoses' | 'settings'>, today: string): MetaMark | null {
  if (!d.settings.specialEvents || d.settings.hiddenModules.includes('eventos')) return null;
  const ed = activeEdition(d);
  if (!ed) return null;
  return marks(ed).find((m) => today >= m.date && today < addDays(m.date, MARK_DAYS)) ?? null;
}

/** Texto do aviso do marco. */
export function markText(m: MetaMark): { title: string; meta: string } {
  if (m.months === 6)
    return { title: `Metamorfose ${m.year}: 6 meses`, meta: 'Metade do caminho: rever prioridades e deixar ir o que perdeu sentido' };
  return { title: `Metamorfose ${m.year}: ${m.months} meses`, meta: 'Relembre o compromisso: os objetivos e a rotina ainda fazem sentido?' };
}
