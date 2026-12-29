/**
 * E81, módulo 2: regras dos widgets da Agenda no Início (Próximo e hoje · Tarefas · Semana · Mês).
 * O ✓ do widget usa `finishTask`, a mesma regra do "Feita" do sino (`noticeDone`): concluir aqui tira o aviso.
 */
import { addRepeat } from './repete.ts';
import { newRepeat } from './repeteTarefa.ts';
import type { AppData, CalendarEvent, RepeatFreq, Task } from './types.ts';
import { addDays, fromISO, uid, WEEKDAYS } from './utils.ts';

const PRIO: Record<string, number> = { alta: 0, media: 1, baixa: 2 };

/** Minutos de "HH:MM". */
const mins = (hm: string) => Number(hm.slice(0, 2)) * 60 + Number(hm.slice(3, 5));

/** Quando, em poucas letras: "em 40 min", "em 4 h", "hoje", "amanhã", "qua", "20/12". */
export function eventWhen(e: Pick<CalendarEvent, 'date' | 'time'>, today: string, hm: string): string {
  if (e.date === today) {
    if (!e.time) return 'hoje';
    const diff = mins(e.time) - mins(hm);
    if (diff <= 0) return 'agora';
    if (diff < 60) return `em ${diff} min`;
    return `em ${Math.floor(diff / 60)} h`;
  }
  return dayWord(e.date, today);
}

/** Dia em uma palavra: "hoje", "amanhã", "ontem", dia da semana (até 6 dias) ou "dd/mm". */
export function dayWord(date: string, today: string): string {
  if (date === today) return 'hoje';
  if (date === addDays(today, 1)) return 'amanhã';
  if (date === addDays(today, -1)) return 'ontem';
  if (date > today && date <= addDays(today, 6)) return WEEKDAYS[fromISO(date).getDay()].toLowerCase();
  return `${date.slice(8, 10)}/${date.slice(5, 7)}`;
}

const byTime = (a: CalendarEvent, b: CalendarEvent) => a.date.localeCompare(b.date) || (a.time || '00:00').localeCompare(b.time || '00:00');

/** Compromissos de um dia, em ordem de horário (dia todo primeiro). */
export function eventsOn(d: AppData, date: string): CalendarEvent[] {
  return d.events.filter((e) => e.date === date).sort(byTime);
}

/** O próximo compromisso (de hoje em diante; os de hoje que já passaram ficam de fora). */
export function nextEvent(d: AppData, today: string, hm: string): CalendarEvent | null {
  return d.events.filter((e) => e.date > today || (e.date === today && (!e.time || e.time >= hm))).sort(byTime)[0] ?? null;
}

/** Hoje (os que ainda não passaram) e amanhã. */
export function todayAndTomorrow(d: AppData, today: string, hm: string): { today: CalendarEvent[]; tomorrow: CalendarEvent[] } {
  return {
    today: eventsOn(d, today).filter((e) => !e.time || e.time >= hm),
    tomorrow: eventsOn(d, addDays(today, 1)),
  };
}

const taskOrder = (a: Task, b: Task) => (a.due ?? '9999').localeCompare(b.due ?? '9999') || (PRIO[a.priority] ?? 1) - (PRIO[b.priority] ?? 1) || a.createdAt.localeCompare(b.createdAt);

/**
 * Tarefas do dia: as abertas com prazo até hoje (atrasadas primeiro) e as feitas hoje que eram para até hoje.
 * `done` de `total` é o "1 de 3" do widget.
 */
export function dayTasks(d: AppData, today: string): { open: Task[]; doneToday: Task[]; done: number; total: number } {
  const open = d.tasks.filter((t) => !t.done && t.due !== null && t.due <= today).sort(taskOrder);
  const doneToday = d.tasks.filter((t) => t.done && t.due !== null && t.due <= today && t.doneAt !== null && sameDay(t.doneAt, today)).sort(taskOrder);
  return { open, doneToday, done: doneToday.length, total: open.length + doneToday.length };
}

/** Tarefas abertas com prazo até daqui a 7 dias (atrasadas, hoje, próximos dias). */
export function upcomingTasks(d: AppData, today: string): Task[] {
  return d.tasks.filter((t) => !t.done && t.due !== null && t.due <= addDays(today, 7)).sort(taskOrder);
}

/** Rótulo do prazo da tarefa: "atrasada", "hoje", "amanhã", dia da semana ou "dd/mm". */
export function taskWhen(due: string, today: string): string {
  return due < today ? 'atrasada' : dayWord(due, today);
}

/** `doneAt` (ISO com hora) cai no dia `today` (hora local)? */
function sameDay(iso: string, today: string): boolean {
  const t = new Date(iso);
  if (Number.isNaN(t.getTime())) return false;
  const local = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
  return local === today;
}

/** ✓ do widget e "Feita" do sino: conclui a tarefa. */
export function finishTask(d: AppData, id: string, now = new Date()): AppData {
  return { ...d, tasks: d.tasks.map((t) => (t.id === id && !t.done ? { ...t, done: true, doneAt: now.toISOString() } : t)) };
}

/** Desfazer do ✓: volta a tarefa a aberta. */
export function reopenTask(d: AppData, id: string): AppData {
  return { ...d, tasks: d.tasks.map((t) => (t.id === id ? { ...t, done: false, doneAt: null } : t)) };
}

/** + Tarefa: título e prazo (null = sem prazo); a repetição vem da frase ("todo dia 5"). Devolve os dados e o id (para o Desfazer). */
export function quickTask(d: AppData, title: string, due: string | null, now = new Date(), id = uid(), repeat?: RepeatFreq): { data: AppData; id: string } {
  const t: Task = { id, title: title.trim(), notes: '', due, priority: 'media', tag: '', done: false, createdAt: now.toISOString(), doneAt: null, remind: false, ...(repeat && due ? { repeat: newRepeat({ freq: repeat, until: null }, due) } : {}) };
  return { data: { ...d, tasks: [...d.tasks, t] }, id };
}

/** + Compromisso: título, dia e horário (vazio = dia todo). "Me lembrar" ligado, como no módulo.
 *  Local e repetição vêm da frase ("academia toda segunda 7h"); com repetição, o id é o da série. */
export function quickEvent(d: AppData, p: { title: string; date: string; time: string; remind?: boolean; location?: string; repeat?: RepeatFreq }, id = uid()): { data: AppData; id: string } {
  const f = { title: p.title.trim(), date: p.date, time: p.time, location: p.location ?? '', description: '', remind: p.remind !== false };
  if (p.repeat) return { data: addRepeat(d, { ...f, people: [] }, { freq: p.repeat, until: null }, undefined, id), id };
  return { data: { ...d, events: [...d.events, { id, ...f }] }, id };
}

/** Desfazer de um + Tarefa ou + Compromisso (se ele repete, sai a série inteira). */
export function removeById(d: AppData, kind: 'tasks' | 'events', id: string): AppData {
  return kind === 'tasks' ? { ...d, tasks: d.tasks.filter((t) => t.id !== id) } : { ...d, events: d.events.filter((e) => e.id !== id && e.serie !== id), eventSeries: d.eventSeries.filter((s) => s.id !== id) };
}
