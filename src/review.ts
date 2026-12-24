/**
 * Revisão semanal: junta Núcleo, Finanças, Agenda, Diário, Saúde e Carreira de uma semana (segunda a domingo).
 */
import type { AppData, Expense, Habit, JournalEntry } from './types.ts';
import { getInvoice, invoiceMonths, openBills, type Bill } from './finance.ts';
import { attributeTotals, isDone, isScheduled } from './habits.ts';
import { addDays, formatDate, fromISO, sum, toISO, todayISO } from './utils.ts';
import { weekPractice } from './practices.ts';
import { voucherBalance } from './vouchers.ts';
import { routineTips, routineWeek, type RoutineTip, type RoutineWeek } from './rotinas.ts';
import { isSaving, signedMove } from './boxes.ts';
import { semanaDesafios } from './desafios.ts';
import { healthWeek } from './saude.ts';
import { dosesOn } from './remedios.ts';
import { isBlankMeeting } from './carreira.ts';

/** Segunda-feira da semana de `day`. */
export function weekStart(day: string): string {
  const wd = fromISO(day).getDay(); // 0 = domingo
  return addDays(day, wd === 0 ? -6 : 1 - wd);
}

/** Semana que a revisão abre por padrão: na segunda, a semana que acabou; nos outros dias, a atual. */
export function defaultReviewWeek(today: string = todayISO()): string {
  const start = weekStart(today);
  return fromISO(today).getDay() === 1 ? addDays(start, -7) : start;
}

export interface HabitWeek {
  habit: Habit;
  done: number;
  scheduled: number;
}

export interface WeekReview {
  start: string;
  end: string;
  routine: HabitWeek[];
  routineDone: number;
  routineScheduled: number;
  quitting: { habit: Habit; slips: number }[];
  /** Pontos de atributo treinados na semana. */
  attributes: { code: string; name: string; color: string; points: number }[];
  spent: number;
  paid: number;
  /** Receitas que entraram na semana. */
  received: number;
  byCategory: { categoryId: string; amount: number }[];
  nextBills: Bill[];
  overdue: Bill[];
  events: number;
  tasksDone: number;
  tasksOverdue: number;
  journal: JournalEntry[];
  nextEvents: number;
  /** M7: autocuidado (práticas do Núcleo), caixinhas e vales da semana. */
  care: { mindMinutes: number; workouts: number; moves: number; total: number };
  saved: { deposited: number; withdrawn: number; boxes: { name: string; amount: number }[] };
  /** N19E: desafios de economia que mexeram na semana (guardado e rendimento). */
  desafios: { nome: string; guardado: number; rendimento: number }[];
  vouchers: { name: string; spent: number; balance: number }[];
  /** M54.3: blocos da rotina na semana (feitos, o que nunca pula e o mais pulado). */
  routines: RoutineWeek;
  routineTips: RoutineTip[];
}

const inRange = (d: string | null | undefined, a: string, b: string) => !!d && d >= a && d <= b;

/**
 * Gasto de um período: contas fora do cartão que vencem nele + compras no cartão feitas nele
 * (uma compra parcelada conta pelo total, no dia da compra). A mesma conta na Revisão e no resumo do dia (E79).
 */
export function spentBetween(d: Pick<AppData, 'expenses'>, start: string, end: string): { categoryId: string; amount: number }[] {
  const seriesTotal = (e: Expense) => sum(d.expenses.filter((x) => x.seriesId === e.seriesId).map((x) => x.amount));
  const out: { categoryId: string; amount: number }[] = [];
  for (const e of d.expenses) {
    if (!e.cardId && inRange(e.dueDate, start, end)) out.push({ categoryId: e.categoryId, amount: e.amount });
    if (e.cardId && inRange(e.purchaseDate, start, end) && (e.kind !== 'parcelada' || e.installment === 1)) {
      out.push({ categoryId: e.categoryId, amount: e.kind === 'parcelada' && e.seriesId ? seriesTotal(e) : e.amount });
    }
  }
  return out;
}

/** Título do registro da Revisão no Diário (é por ele que se sabe se a semana já foi revisada). */
export function reviewTitle(start: string): string {
  const short = (day: string) => formatDate(day, { day: '2-digit', month: 'short' });
  return `Revisão da semana ${short(start)} – ${short(addDays(start, 6))}`;
}

export function weekReview(d: AppData, start: string, today: string = todayISO()): WeekReview {
  const end = addDays(start, 6);
  const last = end < today ? end : today; // só conta dias que já passaram
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i)).filter((x) => x <= last);

  // Núcleo
  const routine: HabitWeek[] = d.habits
    .filter((h) => h.kind !== 'abandonar')
    .map((h) => {
      const created = toISO(new Date(h.createdAt));
      const planned = days.filter((x) => isScheduled(h, x) && (x >= created || isDone(h, x)));
      return { habit: h, scheduled: planned.length, done: planned.filter((x) => isDone(h, x)).length };
    })
    .filter((r) => r.scheduled > 0)
    .sort((a, b) => a.done / a.scheduled - b.done / b.scheduled);
  const quitting = d.habits.filter((h) => h.kind === 'abandonar' && h.startDate <= last && (!h.archivedAt || h.archivedAt >= start)).map((h) => ({ habit: h, slips: h.slips.filter((x) => inRange(x, start, last)).length }));

  const spentItems = spentBetween(d, start, end);
  const cat = new Map<string, number>();
  for (const i of spentItems) cat.set(i.categoryId, (cat.get(i.categoryId) ?? 0) + i.amount);
  const invoicesPaid = d.cards.flatMap((c) => invoiceMonths(d, c.id).map((m) => getInvoice(d, c, m, today))).filter((i) => inRange(i.paidAt, start, end));
  const paid = sum([...d.expenses.filter((e) => !e.cardId && inRange(e.paidAt, start, end)).map((e) => e.amount), ...invoicesPaid.map((i) => i.total)]);
  const upcoming = openBills(d, addDays(end, 7), today);

  return {
    start,
    end,
    routine,
    routineDone: sum(routine.map((r) => r.done)),
    routineScheduled: sum(routine.map((r) => r.scheduled)),
    quitting,
    attributes: attributeTotals(d.habits, start, last),
    spent: sum(spentItems.map((i) => i.amount)),
    paid,
    received: sum(d.incomes.filter((i) => inRange(i.receivedAt, start, end)).map((i) => i.amount)),
    byCategory: [...cat.entries()].map(([categoryId, amount]) => ({ categoryId, amount: Math.round(amount * 100) / 100 })).sort((a, b) => b.amount - a.amount),
    nextBills: upcoming.filter((b) => b.dueDate > end),
    overdue: upcoming.filter((b) => b.dueDate < today),
    events: d.events.filter((e) => inRange(e.date, start, end)).length,
    tasksDone: d.tasks.filter((t) => t.done && t.doneAt && inRange(toISO(new Date(t.doneAt)), start, end)).length,
    tasksOverdue: d.tasks.filter((t) => !t.done && t.due !== null && t.due < today).length,
    journal: d.journal.filter((j) => inRange(toISO(new Date(j.createdAt)), start, end)).sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    nextEvents: d.events.filter((e) => e.date > end && e.date <= addDays(end, 7)).length,
    care: weekPractice(d.sessions, last, start),
    saved: savedWeek(d, start, end),
    desafios: semanaDesafios(d, start, end),
    vouchers: d.vouchers
      .map((v) => ({ name: v.name, spent: sum(d.expenses.filter((e) => e.voucherId === v.id && inRange(e.paidAt ?? e.dueDate, start, end)).map((e) => e.amount)), balance: voucherBalance(d, v, last) }))
      .filter((v) => v.spent > 0),
    routines: routineWeek(d.rotinas, start, last, today),
    /** Aprender com o uso (M54): blocos pulados várias vezes no mesmo horário, com um novo horário sugerido. */
    routineTips: routineTips(d.rotinas, start, last, today),
  };
}

/** I4: Saúde na semana. Cada parte só vem quando foi usada (null ou 0 = não mostra). */
export interface HealthReview {
  sleep: { average: number; nights: number } | null;
  /** Dias que bateram a meta, dos dias já passados. */
  water: { met: number; days: number } | null;
  /** Dias com todas as doses, dos dias que tinham dose. */
  meds: { full: number; days: number } | null;
  appts: number;
}

export function healthReview(d: Pick<AppData, 'health' | 'habits'>, start: string, today: string = todayISO()): HealthReview | null {
  if (!d.health || start > today) return null;
  const w = healthWeek(d, start, today);
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i)).filter((x) => x <= today);
  const doseDays = days.filter((x) => dosesOn(d, x).length > 0).length;
  const out: HealthReview = {
    sleep: w.sleepAvg === null ? null : { average: w.sleepAvg, nights: w.nights },
    water: w.waterDays ? { met: w.waterMet, days: days.length } : null,
    meds: doseDays ? { full: w.meds.fullDays, days: doseDays } : null,
    appts: d.health.appts.filter((a) => a.done && inRange(a.date, start, addDays(start, 6))).length,
  };
  return out.sleep || out.water || out.meds || out.appts ? out : null;
}

/** I4: Carreira na semana: reuniões e entregas dos projetos com data nela. */
export interface CareerReview {
  meetings: number;
  /** Entregas com data na semana: feitas e total (a entrega não guarda o dia em que foi feita). */
  deliveriesDone: number;
  deliveries: number;
  /** Abertas com data vencida até o fim da semana, em projetos não concluídos. */
  late: number;
}

export function careerReview(d: Pick<AppData, 'career'>, start: string, today: string = todayISO()): CareerReview | null {
  const end = addDays(start, 6);
  const inWeek = d.career.projects.flatMap((p) => p.deliveries).filter((x) => inRange(x.date, start, end));
  const out: CareerReview = {
    meetings: d.career.meetings.filter((m) => inRange(m.date, start, end) && !isBlankMeeting(m)).length,
    deliveriesDone: inWeek.filter((x) => x.done).length,
    deliveries: inWeek.length,
    late: d.career.projects.filter((p) => p.status !== 'concluido').flatMap((p) => p.deliveries).filter((x) => !x.done && x.date && x.date < today && x.date <= end).length,
  };
  return out.meetings || out.deliveries || out.late ? out : null;
}

/** Caixinhas na semana: quanto entrou, quanto saiu e o saldo de cada uma que mexeu. */
function savedWeek(d: AppData, start: string, end: string) {
  const moves = d.boxes.flatMap((b) => b.moves.filter((m) => inRange(m.date, start, end) && isSaving(m)).map((m) => ({ box: b.name, signed: signedMove(m) })));
  const byBox = new Map<string, number>();
  for (const m of moves) byBox.set(m.box, (byBox.get(m.box) ?? 0) + m.signed);
  return {
    deposited: sum(moves.filter((m) => m.signed > 0).map((m) => m.signed)),
    withdrawn: sum(moves.filter((m) => m.signed < 0).map((m) => -m.signed)),
    boxes: [...byBox.entries()].map(([name, amount]) => ({ name, amount })),
  };
}
