/**
 * Dia livre (modo "meter o loko"): por um dia, o app não cobra nada.
 * - Avisos do sino, toques do dia e missões da Jornada somem (`isFreeDay` em notices, toques e missions).
 * - Hábitos ativos ganham uma pausa só daquele dia: a sequência congela e não conta falta.
 * - A rotina do dia vira "Dia livre" (sem blocos), sem aparecer como "pulei".
 * - Nada é registrado sobre o dia; no dia seguinte tudo volta sozinho.
 */
import type { AppData, FreeDay } from './types.ts';
import { addDays } from './utils.ts';
import { currentPause, pauseHabit, resumeHabit } from './habits.ts';
import { FREE_ID } from './rotinas.ts';

export const isFreeDay = (d: Pick<AppData, 'freeDay'>, today: string): boolean => d.freeDay?.day === today;

export function normalizeFreeDay(raw: unknown): FreeDay | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(r.day)) return null;
  return {
    day: r.day,
    model: typeof r.model === 'string' ? r.model : null,
    habits: Array.isArray(r.habits) ? r.habits.filter((x): x is string => typeof x === 'string') : [],
  };
}

/** Ligar o dia livre hoje. */
export function startFreeDay(today: string) {
  return (d: AppData): AppData => {
    if (isFreeDay(d, today)) return d;
    const ids = d.habits.filter((h) => h.kind !== 'abandonar' && !h.archivedAt && !currentPause(h, today)).map((h) => h.id);
    let out = ids.reduce((acc, id) => pauseHabit(id, today, addDays(today, 1))(acc), d);
    const prev = today in out.rotinas.overrides ? out.rotinas.overrides[today] : null;
    out = { ...out, rotinas: { ...out.rotinas, overrides: { ...out.rotinas.overrides, [today]: FREE_ID } } };
    return { ...out, freeDay: { day: today, model: prev, habits: ids } };
  };
}

/** Encerrar antes da hora: hábitos e rotina voltam como estavam. */
export function endFreeDay(today: string) {
  return (d: AppData): AppData => {
    const f = d.freeDay;
    if (!f) return d;
    if (f.day !== today) return { ...d, freeDay: null };
    let out = f.habits.reduce((acc, id) => resumeHabit(id, today)(acc), d);
    const overrides = { ...out.rotinas.overrides };
    if (f.model === null) delete overrides[today];
    else overrides[today] = f.model;
    out = { ...out, rotinas: { ...out.rotinas, overrides } };
    return { ...out, freeDay: null };
  };
}

/** Cartão do Dia livre arrastado para o lado: some só hoje e volta sozinho amanhã. */
export const freeCardHidden = (d: Pick<AppData, 'settings'>, today: string): boolean => d.settings.freeCardHiddenOn === today;

export function hideFreeCard(day: string) {
  return (d: AppData): AppData => ({ ...d, settings: { ...d.settings, freeCardHiddenOn: day } });
}
