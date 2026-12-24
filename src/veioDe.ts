/**
 * I7: "Virar tarefa" e "Pôr na Agenda" a partir de nota, ideia, registro do Diário e combinado de reunião.
 * A tarefa ou o compromisso guarda de onde veio (`from`), e a ficha mostra o caminho de volta.
 * É diferente de `origin`, que é de quem é criado e mantido por outro módulo.
 */
import type { AppData, JournalEntry, Note } from './types.ts';
import { meetingTitle } from './carreira.ts';
import { linesOf, noteSection, titleOf } from './notas.ts';

export const fromNote = (n: Pick<Note, 'id'>): string => `nota/${n.id}`;
export const fromEntry = (e: Pick<JournalEntry, 'id'>): string => `diario/${e.id}`;
export const fromTodo = (meetingId: string, todoId: string): string => `combinado/${meetingId}/${todoId}`;

export const noteTitle = (n: Note): string => (titleOf(n) === 'Sem título' ? '' : titleOf(n));
/** Título do registro do Diário ou, sem ele, o resumo ou a primeira linha do texto. */
export const entryStart = (e: Pick<JournalEntry, 'title' | 'summary' | 'content'>): string =>
  (e.title.trim() || e.summary.trim() || linesOf(e.content)[0] || '').slice(0, 80);

/** O caminho de volta: o texto e o endereço. null = não veio de lugar nenhum, ou a origem foi apagada. */
export function cameFrom(d: AppData, from: string | undefined): { label: string; name: string; to: string } | null {
  const [kind, id] = (from ?? '').split('/');
  if (kind === 'nota') {
    const n = d.notes.find((x) => x.id === id);
    return n ? { label: n.kind === 'ideia' ? 'Veio de uma ideia' : 'Veio de uma nota', name: titleOf(n), to: `${noteSection(n)}/abrir-${id}` } : null;
  }
  if (kind === 'diario') {
    const e = d.journal.find((x) => x.id === id);
    return e ? { label: 'Veio do Diário', name: entryStart(e) || 'Registro', to: `diario/abrir-${id}` } : null;
  }
  if (kind === 'combinado') {
    const m = d.career.meetings.find((x) => x.id === id);
    return m ? { label: 'Veio de uma reunião', name: meetingTitle(m), to: `carreira/abrir-m-${id}` } : null;
  }
  return null;
}

/**
 * E79: o combinado e a tarefa que veio dele são a mesma coisa: concluir um conclui o outro, e desmarcar reabre os dois.
 * Vale também para o combinado levado para a próxima reunião da série (o mesmo id nas duas). Chamado em `umaVez.ts`.
 */
export function syncMeetingTodos(prev: AppData, next: AppData): AppData {
  if (prev.tasks === next.tasks && prev.career.meetings === next.career.meetings) return next;
  const moved = new Map<string, boolean>();
  const todoOf = (from: string | undefined) => (from?.startsWith('combinado/') ? from.split('/')[2] : undefined);
  const tasks = new Map(prev.tasks.map((t) => [t.id, t.done]));
  for (const t of next.tasks) {
    const id = todoOf(t.from);
    if (id && tasks.has(t.id) && tasks.get(t.id) !== t.done) moved.set(id, t.done);
  }
  const todos = new Map(prev.career.meetings.flatMap((m) => m.todos.map((t): [string, boolean] => [`${m.id}/${t.id}`, t.done])));
  for (const m of next.career.meetings) for (const t of m.todos) if (todos.has(`${m.id}/${t.id}`) && todos.get(`${m.id}/${t.id}`) !== t.done) moved.set(t.id, t.done);
  if (!moved.size) return next;
  const off = (id: string | undefined, done: boolean) => id !== undefined && moved.has(id) && moved.get(id) !== done;
  let d = next;
  if (next.career.meetings.some((m) => m.todos.some((t) => off(t.id, t.done))))
    d = { ...d, career: { ...d.career, meetings: d.career.meetings.map((m) => (m.todos.some((t) => off(t.id, t.done)) ? { ...m, todos: m.todos.map((t) => (off(t.id, t.done) ? { ...t, done: !t.done } : t)) } : m)) } };
  if (next.tasks.some((t) => off(todoOf(t.from), t.done))) {
    const at = new Date().toISOString();
    d = { ...d, tasks: d.tasks.map((t) => (off(todoOf(t.from), t.done) ? { ...t, done: !t.done, doneAt: t.done ? null : at } : t)) };
  }
  return d;
}
