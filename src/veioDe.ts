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
