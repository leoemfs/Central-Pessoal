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
import type { CardLayouts } from './cardLayout.ts';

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

/**
 * Chave "Dia livre (Chutar o balde)" de Configurações › Início. Instalação nova começa desligada (o convite de todo dia
 * incitava a procrastinar); quem já usava segue como estava: ligado, ou desligado se tinha tirado o cartão do Início.
 */
export function normalizeFreeOn(raw: unknown, cards: CardLayouts, fresh: boolean): boolean {
  if (typeof raw === 'boolean') return raw;
  return !fresh && !cards.inicio?.hidden.includes('livre');
}

/** O cartão deixou de ser ligado e desligado na lista de widgets: tira o "escondido" antigo, para a chave nova valer sozinha. */
export function freeOutOfLayout(cards: CardLayouts): CardLayouts {
  const l = cards.inicio;
  return l?.hidden.includes('livre') ? { ...cards, inicio: { ...l, hidden: l.hidden.filter((x) => x !== 'livre') } } : cards;
}

/** Depois de usar o dia livre, o convite fica fora do Início por 72h (só no ⋮). */
export const FREE_REST_MS = 72 * 60 * 60 * 1000;

/** Ligar o dia livre hoje (guarda a hora, para o descanso de 72h do convite). */
export function startFreeDay(today: string, now = Date.now()) {
  return (d: AppData): AppData => {
    if (isFreeDay(d, today)) return d;
    d = { ...d, settings: { ...d.settings, freeUsedAt: now } };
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

/** O convite "Hoje eu chuto o balde" aparece no Início? Só com a chave ligada, e não se foi arrastado hoje nem nas 72h depois de usar. */
export const freeInviteShown = (d: Pick<AppData, 'settings'>, today: string, now: number): boolean =>
  d.settings.freeDayOn && !freeCardHidden(d, today) && now - (d.settings.freeUsedAt || 0) >= FREE_REST_MS;

/** "Chutar o balde" no ⋮ do Início: com a chave ligada, quando o convite não está no Início e hoje não é dia livre. */
export const freeInMenu = (d: Pick<AppData, 'settings' | 'freeDay'>, today: string, now: number): boolean =>
  d.settings.freeDayOn && !isFreeDay(d, today) && !freeInviteShown(d, today, now);

/** Barra de percurso do dia livre: quanto do dia já passou (0 a 1) e quanto falta ("9h40", "25 min"). */
export function freeDayProgress(now: Date): { done: number; left: string } {
  const min = now.getHours() * 60 + now.getMinutes();
  const rest = Math.max(0, 1440 - min);
  const h = Math.floor(rest / 60);
  const m = rest % 60;
  return { done: min / 1440, left: h ? `${h}h${String(m).padStart(2, '0')}` : `${m} min` };
}
