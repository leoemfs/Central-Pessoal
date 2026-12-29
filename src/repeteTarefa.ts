/**
 * M77: tarefa que se repete (toda semana, todo mês ou todo ano; todo dia é papel de Hábitos e Rotinas).
 * - Só existe a tarefa da vez. Concluiu, em qualquer lugar (lista, Início, sino, Destravar, Google Tarefas, outro
 *   aparelho), a gravação dos dados (`store.tsx`) passa por `rollTasks`, que cria a próxima.
 * - A próxima data conta do **prazo combinado**, não do dia em que foi feita; datas que já tinham passado são puladas.
 * - O id da próxima é fixo (repetição + dia): dois aparelhos que concluem a mesma tarefa não criam duas. Ele só usa
 *   letras, números e hífen, porque vai na marca `MyKhaos #<id>` do Google Tarefas (`tasksSync.ts`).
 * - Reabriu a concluída: a próxima sai, se ninguém mexeu nela.
 */
import { occurrence, type EventScope, type RepeatRule } from './repete.ts';
import type { AppData, Task, TaskRepeat } from './types.ts';
import { addDays, formatDate, toISO, todayISO, uid } from './utils.ts';

/** Tarefa criada por um bloco da rotina já volta sozinha: não tem Repetir. */
export const canRepeat = (t: Task | undefined): boolean => !t?.origin;

/** A repetição que ainda vale nesta tarefa. A concluída, ou a reaberta que já tem a próxima, não repete mais. */
export const repeatOf = (t: Task | undefined): TaskRepeat | null => (t?.repeat && !t.done && !t.repeat.next && canRepeat(t) ? t.repeat : null);

export const newRepeat = (rule: RepeatRule, due: string, serie: string = uid()): TaskRepeat => ({ serie, freq: rule.freq, until: rule.until, start: due, day: due, next: null });

/** O dia da próxima: depois do dia desta (e do prazo, se ela foi adiada), sem as datas antes de `from`. null = acabou. */
export function nextDay(r: TaskRepeat, from: string, due: string | null = null): string | null {
  const after = due && due > r.day ? due : r.day;
  for (let k = 0; ; k++) {
    const day = occurrence(r.freq, r.start, k);
    if (r.until && day > r.until) return null;
    if (day > after && day >= from) return day;
  }
}

/** O dia (daqui) em que foi concluída. */
function doneDay(t: Task, today: string): string {
  if (!t.doneAt) return today;
  if (t.doneAt.length === 10) return t.doneAt;
  const at = new Date(t.doneAt);
  return Number.isNaN(at.getTime()) ? today : toISO(at);
}

const nextId = (r: TaskRepeat, day: string) => `rep-${r.serie.replace(/[^\w-]/g, '-')}-${day}`;

/** A próxima leva tudo da anterior. O combinado de reunião fica só com a primeira: ele se conclui uma vez só. */
function copyTo(t: Task, r: TaskRepeat, day: string, now: string): Task {
  const { from, ...rest } = t;
  return { ...rest, ...(from && !from.startsWith('combinado/') ? { from } : {}), id: nextId(r, day), due: day, done: false, doneAt: null, createdAt: now, repeat: { ...r, day, next: null } };
}

/** Ninguém mexeu na próxima desde que ela nasceu desta. */
function untouched(t: Task, n: Task): boolean {
  const a = t.repeat!;
  const b = n.repeat;
  return !n.done && !!b && !b.next && b.serie === a.serie && b.freq === a.freq && b.start === a.start && b.until === a.until && n.due === b.day
    && n.title === t.title && n.notes === t.notes && n.priority === t.priority && n.tag === t.tag && !n.remind === !t.remind && n.goalId === t.goalId && n.step === t.step;
}

/** Cria a próxima de cada tarefa concluída que repete, e tira a próxima da que foi reaberta. Sem mudança, devolve o mesmo objeto. */
export function rollTasks(d: AppData, today: string = todayISO(), now: string = new Date().toISOString()): AppData {
  if (!d.tasks.some((t) => t.repeat && t.done !== !!t.repeat.next)) return d;
  const byId = new Map(d.tasks.map((t) => [t.id, t]));
  const link = new Map<string, string | null>();
  const gone = new Set<string>();
  const born: Task[] = [];
  for (const t of d.tasks) {
    const r = t.repeat;
    if (!r || t.done === !!r.next || !canRepeat(t)) continue;
    if (t.done) {
      const day = nextDay(r, doneDay(t, today), t.due);
      if (!day) continue;
      const n = copyTo(t, r, day, now);
      if (!byId.has(n.id)) {
        byId.set(n.id, n);
        born.push(n);
      }
      link.set(t.id, n.id);
    } else {
      const n = byId.get(r.next!);
      if (!n || !untouched(t, n)) continue;
      gone.add(n.id);
      link.set(t.id, null);
    }
  }
  if (!link.size) return d;
  const tasks = d.tasks.filter((t) => !gone.has(t.id)).map((t) => (link.has(t.id) ? { ...t, repeat: { ...t.repeat!, next: link.get(t.id)! } } : t));
  return { ...d, tasks: [...tasks, ...born] };
}

/** Excluir "só desta vez": esta sai e a próxima entra. */
export function skipTask(d: AppData, id: string, today: string = todayISO(), now: string = new Date().toISOString()): AppData {
  const t = d.tasks.find((x) => x.id === id);
  const r = repeatOf(t);
  const day = r && nextDay(r, today, t!.due);
  const tasks = d.tasks.filter((x) => x.id !== id);
  if (!r || !day || tasks.some((x) => x.id === nextId(r, day))) return { ...d, tasks };
  return { ...d, tasks: [...tasks, copyTo(t!, r, day, now)] };
}

/**
 * A repetição da tarefa salva na janela. `scope`: o prazo mudou só desta vez ou para as próximas também?
 * Parou de repetir = null, e não ausente: a junção de dois aparelhos (`mergeData`) traria de volta um campo que sumiu.
 */
export function repeatFor(old: TaskRepeat | null, rule: RepeatRule | null, due: string, scope: EventScope = 'one'): TaskRepeat | null {
  if (!rule) return null;
  if (!old || rule.freq !== old.freq || scope === 'next') return newRepeat(rule, due);
  return { ...old, until: rule.until };
}

/** "5 de fevereiro" (com o ano, quando está longe). */
export const longDay = (day: string, today: string = todayISO()): string =>
  formatDate(day, { day: 'numeric', month: 'long', ...(day > addDays(today, 330) ? { year: 'numeric' as const } : {}) });

/** O aviso ao concluir (chamar antes de concluir): "A próxima ficou para 5 de fevereiro". Vazio = não repete. */
export function nextText(t: Task | undefined, today: string = todayISO()): string {
  const r = repeatOf(t);
  if (!r) return '';
  const day = nextDay(r, today, t!.due);
  return day ? `A próxima ficou para ${longDay(day, today)}` : 'Era a última vez';
}

/** Busca: de cada repetição, só a aberta (ou, se acabou, a última feita). */
export function searchTasks(list: Task[]): Task[] {
  const best = new Map<string, Task>();
  for (const t of list) {
    if (!t.repeat) continue;
    const b = best.get(t.repeat.serie);
    if (!b || t.repeat.day > b.repeat!.day) best.set(t.repeat.serie, t);
  }
  return list.filter((t) => !t.repeat || !t.done || best.get(t.repeat.serie) === t);
}
