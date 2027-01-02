/**
 * Agenda › Próximos: compromissos, tarefas com prazo e contas em aberto, numa lista corrida por dia.
 * O que já passou e não foi resolvido (tarefa ou conta) aparece em "Atrasados".
 */
import type { AppData } from './types.ts';
import { getInvoice, invoiceMonths, openBills } from './finance.ts';
import { addDays, daysInMonth, fromISO, monthKey, todayISO } from './utils.ts';

export interface UpcomingItem {
  key: string;
  kind: 'evento' | 'tarefa' | 'conta';
  title: string;
  day: string;
  /** Hora do compromisso (HH:MM) ou vazio. */
  time: string;
  amount: number | null;
  /** id do compromisso ou da tarefa; na conta, a chave da conta. */
  ref: string;
  /** 🔔 Me lembrar ligado (N3). */
  remind: boolean;
  /** Módulo de onde veio (para a cor do ícone): conta = Finanças; compromisso criado por outro módulo = esse módulo. */
  module: string;
  /** Só em mês que já passou: tarefa concluída ou conta paga. */
  feito?: boolean;
}

export interface Upcoming {
  overdue: UpcomingItem[];
  days: { day: string; items: UpcomingItem[] }[];
  total: number;
}

const ORDER = { evento: 0, tarefa: 1, conta: 2 } as const;

const emOrdem = (a: UpcomingItem, b: UpcomingItem) => a.day.localeCompare(b.day) || ORDER[a.kind] - ORDER[b.kind] || (a.time || '99').localeCompare(b.time || '99') || a.title.localeCompare(b.title);

const doEvento = (e: AppData['events'][number]): UpcomingItem => ({ key: `e:${e.id}`, kind: 'evento', title: e.title, day: e.date, time: e.time, amount: null, ref: e.id, remind: e.remind !== false, module: e.origin ? e.origin.split('/')[0] || 'agenda' : 'agenda' });

function porDia(items: UpcomingItem[]): Upcoming['days'] {
  const m = new Map<string, UpcomingItem[]>();
  for (const i of items) m.set(i.day, [...(m.get(i.day) ?? []), i]);
  return [...m].map(([day, its]) => ({ day, items: its }));
}

export function upcoming(d: AppData, today: string = todayISO(), horizon = 30): Upcoming {
  const until = addDays(today, horizon);
  const items: UpcomingItem[] = [];
  for (const e of d.events) if (e.date >= today && e.date <= until) items.push(doEvento(e));
  for (const t of d.tasks) {
    if (!t.done && t.due && t.due <= until) items.push({ key: `t:${t.id}`, kind: 'tarefa', title: t.title, day: t.due, time: '', amount: null, ref: t.id, remind: t.remind === true, module: 'agenda' });
  }
  for (const b of openBills(d, until, today)) {
    items.push({ key: `b:${b.key}`, kind: 'conta', title: b.title, day: b.dueDate, time: '', amount: b.amount, ref: b.key, remind: d.settings.googleCalendar.on && d.settings.googleCalendar.bills, module: 'financas' });
  }
  items.sort(emOrdem);
  const overdue = items.filter((i) => i.day < today);
  return { overdue, days: porDia(items.filter((x) => x.day >= today)), total: items.length };
}

/**
 * E114, na barra Fixa: o mês escolhido nas abas da Agenda.
 * Mês atual: de hoje até o fim, com pelo menos os 7 dias seguintes, e os atrasados. Mês futuro: inteiro. Mês passado: o que teve.
 */
export function upcomingInMonth(d: AppData, month: string, today: string = todayISO()): Upcoming {
  const atual = monthKey(today);
  const fim = `${month}-${String(daysInMonth(month)).padStart(2, '0')}`;
  if (month === atual) return upcoming(d, today, Math.max(7, daysInMonth(month) - fromISO(today).getDate()));
  if (month > atual) {
    const ate = Math.round((fromISO(fim).getTime() - fromISO(today).getTime()) / 86400000);
    const days = upcoming(d, today, ate).days.filter((x) => monthKey(x.day) === month);
    return { overdue: [], days, total: days.reduce((n, x) => n + x.items.length, 0) };
  }
  const items: UpcomingItem[] = d.events.filter((e) => monthKey(e.date) === month).map(doEvento);
  for (const t of d.tasks) if (t.due && monthKey(t.due) === month) items.push({ key: `t:${t.id}`, kind: 'tarefa', title: t.title, day: t.due, time: '', amount: null, ref: t.id, remind: false, module: 'agenda', feito: t.done });
  const conta = (key: string, title: string, day: string, amount: number, paga: boolean) => {
    if (monthKey(day) === month) items.push({ key: `b:${key}`, kind: 'conta', title, day, time: '', amount, ref: key, remind: false, module: 'financas', feito: paga });
  };
  for (const e of d.expenses) if (!e.cardId) conta(e.id, e.description, e.dueDate, e.amount, e.paidAt !== null);
  for (const card of d.cards)
    for (const m of invoiceMonths(d, card.id)) {
      const inv = getInvoice(d, card, m, today);
      conta(`${card.id}:${m}`, `Fatura ${card.name}`, inv.dueDate, inv.total, inv.paidAt !== null);
    }
  items.sort(emOrdem);
  return { overdue: [], days: porDia(items), total: items.length };
}

/**
 * N3: liga/desliga o 🔔 de um item do Próximos. Reunião de Carreira muda na própria reunião;
 * os outros compromissos e as tarefas mudam neles mesmos. Conta não muda aqui (null): o aviso das contas é geral.
 */
export function toggleRemind(d: AppData, it: UpcomingItem): AppData | null {
  const on = !it.remind;
  if (it.kind === 'tarefa') return { ...d, tasks: d.tasks.map((t) => (t.id === it.ref ? { ...t, remind: on } : t)) };
  if (it.kind !== 'evento') return null;
  const ev = d.events.find((e) => e.id === it.ref);
  if (!ev) return null;
  const meetingId = ev.origin?.match(/^carreira\/abrir-m-(.+)$/)?.[1];
  const events = d.events.map((e) => (e.id === it.ref ? { ...e, remind: on, ...(e.serie ? { solo: true } : {}) } : e));
  if (meetingId) return { ...d, events, career: { ...d.career, meetings: d.career.meetings.map((m) => (m.id === meetingId ? { ...m, remind: on } : m)) } };
  return { ...d, events };
}
