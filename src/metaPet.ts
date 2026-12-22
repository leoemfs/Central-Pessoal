/**
 * N13 Metamorfose, pacote 4: pet borboleta na Jornada. Regras puras, sem interface.
 * - N13.2: o ovo nasce com o primeiro passo feito (`hatched`); antes disso, só o aviso de que ele espera (`eggWaiting`).
 * - Fase pelos marcos (nunca volta): ovo ao nascer, lagarta aos 3 meses,
 *   casulo aos 6, borboleta aos 9.
 * - Presença (não produtividade): revisão feita, Diário ou sono anotado nos últimos 7 dias deixa o pet ativo;
 *   sem nada, ele descansa. Nunca fica triste.
 */
import type { AppData } from './types.ts';
import { activeEdition, marks } from './metaAcompanhamento.ts';
import { hatched } from './metaVersao.ts';
import { addDays } from './utils.ts';

export type MetaPetPhase = 'ovo' | 'lagarta' | 'casulo' | 'borboleta';
export const PHASES: MetaPetPhase[] = ['ovo', 'lagarta', 'casulo', 'borboleta'];
export const PHASE_LABEL: Record<MetaPetPhase, string> = { ovo: 'Ovo', lagarta: 'Lagarta', casulo: 'Casulo', borboleta: 'Borboleta' };

export interface MetaPet {
  year: number;
  phase: MetaPetPhase;
  /** true = teve presença nos últimos 7 dias; false = descansando. */
  active: boolean;
  /** Dia em que chega a próxima fase (null na borboleta). */
  next: string | null;
  /** Presenças dos últimos 7 dias, para a frase. */
  review: boolean;
  diary: boolean;
  sleep: boolean;
}

/** Fase do pet hoje, contada pelos marcos de 3, 6 e 9 meses. */
export function phaseOn(dates: string[], today: string): MetaPetPhase {
  const passed = dates.filter((d) => today >= d).length;
  return PHASES[Math.min(passed, 3)];
}

const petEdition = (d: Pick<AppData, 'metamorfoses' | 'settings'>) => (!d.settings.specialEvents || d.settings.hiddenModules.includes('eventos') ? undefined : activeEdition(d));

/** Ano da edição Ativa cujo ovo ainda espera o primeiro passo; null se já nasceu ou não há edição. */
export function eggWaiting(d: Pick<AppData, 'metamorfoses' | 'settings'>): number | null {
  const ed = petEdition(d);
  return ed && !hatched(ed) ? ed.year : null;
}

/** O pet da edição Ativa, com a chave Eventos especiais ligada; null sem edição ativa. */
export function metaPet(d: Pick<AppData, 'metamorfoses' | 'settings' | 'journal' | 'health'>, today: string): MetaPet | null {
  const ed = petEdition(d);
  if (!ed || !hatched(ed)) return null;
  const dates = marks(ed).map((m) => m.date);
  const phase = phaseOn(dates, today);
  const from = addDays(today, -6);
  const inWeek = (day: string) => day >= from && day <= today;
  const entries = d.journal.filter((j) => inWeek(j.createdAt.slice(0, 10)));
  const review = entries.some((j) => j.tag === 'Revisão');
  const diary = entries.some((j) => j.tag !== 'Revisão');
  const sleep = Object.entries(d.health?.sleep ?? {}).some(([day, e]) => inWeek(day) && !!e && !!e.bed && !!e.wake);
  const next = dates.find((x) => today < x) ?? null;
  return { year: ed.year, phase, active: review || diary || sleep, next, review, diary, sleep };
}

/** Frase do pet: sempre gentil. */
export function petLine(p: MetaPet): string {
  if (!p.active) return 'Descansando. Volta a se mexer quando você aparecer: uma revisão, o Diário ou o sono anotado.';
  const did = [p.review && 'a revisão', p.diary && 'o Diário', p.sleep && 'o sono'].filter(Boolean) as string[];
  const list = did.length > 1 ? `${did.slice(0, -1).join(', ')} e ${did[did.length - 1]}` : did[0];
  return `Acordado: esta semana teve ${list}.`;
}
