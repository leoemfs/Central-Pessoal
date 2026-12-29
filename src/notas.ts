/**
 * M17: Notas e Banco de ideias. Uma ideia é uma nota com `kind: 'ideia'`.
 * Telas: Notas (só notas) · Ideias (com situação) · Arquivados. M92: as etiquetas são uma lista só para as duas, e cada nota pode ter várias.
 */
import type { AppData, BecomeKind, CalendarEvent, IdeaStatus, Note, NoteKind, Task } from './types.ts';
import { emptyDoc, newNotebook } from './estudos.ts';
import { mdToDoc } from './studyPack.ts';
import { newItem, newList } from './lists.ts';
import { newCareerGoal } from './objetivos.ts';

export const DEFAULT_NOTE_TAGS = ['Inspiração', 'Ideia solta', 'Lembrete', 'Trabalho'];
export const IDEA_STATUSES: { value: IdeaStatus; label: string; group: string }[] = [
  { value: 'nova', label: 'Nova', group: 'Novas' },
  { value: 'pensando', label: 'Pensando', group: 'Pensando' },
  { value: 'guardada', label: 'Guardada', group: 'Guardadas' },
];

/** Lista de nomes limpa: sem vazios, sem repetidos (ignorando maiúsculas), até 30 caracteres. */
export function cleanNames(raw: unknown, fallback: string[]): string[] {
  if (!Array.isArray(raw)) return [...fallback];
  const out: string[] = [];
  for (const x of raw) {
    if (typeof x !== 'string') continue;
    const name = x.trim().slice(0, 30);
    if (name && !out.some((o) => o.toLowerCase() === name.toLowerCase())) out.push(name);
  }
  return out;
}

/** As etiquetas de uma nota, sempre com `category` igual à primeira. */
export const withTags = (tags: string[]): Pick<Note, 'tags' | 'category'> => ({ tags, category: tags[0] ?? '' });

/**
 * Etiquetas de uma nota guardada. Sem `tags`, é de antes do M92: a categoria vira a primeira etiqueta.
 * Com `tags` e a categoria diferente da primeira, um aparelho em versão antiga trocou (ou tirou) a categoria: vale a troca, e as outras ficam.
 */
export function fixTags(tags: unknown, category: unknown): Pick<Note, 'tags' | 'category'> {
  const cat = typeof category === 'string' ? category.trim().slice(0, 30) : '';
  const list = cleanNames(tags, []);
  if (Array.isArray(tags) && cat === (list[0] ?? '')) return withTags(list);
  return withTags(cleanNames([cat, ...list.slice(1)], []));
}

/** A lista de etiquetas e as notas combinando: mesma letra maiúscula, e etiqueta em uso que faltava na lista volta para ela. */
export function matchTags(names: string[], notes: Note[]): { names: string[]; notes: Note[] } {
  const all = cleanNames([...names, ...notes.flatMap((n) => n.tags)], []);
  const byKey = new Map(all.map((x) => [x.toLowerCase(), x]));
  return { names: all, notes: notes.map((n) => (n.tags.every((t) => all.includes(t)) ? n : { ...n, ...withTags(n.tags.map((t) => byKey.get(t.toLowerCase()) ?? t)) })) };
}

/** Marca ou desmarca uma etiqueta (a nova entra no fim). */
export const setTag = (n: Note, tag: string, on: boolean): Pick<Note, 'tags' | 'category'> =>
  withTags(on ? (n.tags.includes(tag) ? n.tags : [...n.tags, tag]) : n.tags.filter((t) => t !== tag));

export function newNote(id: string, kind: NoteKind, now: string, extra: Partial<Omit<Note, 'category'>> = {}): Note {
  return { id, title: '', content: '', pinned: false, updatedAt: now, kind, status: 'nova', archived: false, became: null, color: '', checklist: false, remindAt: '', doc: null, audios: [], order: topOrder(now), ...extra, ...withTags(extra.tags ?? []) };
}

export const isBlankNote = (n: Note) => !n.title.trim() && !n.content.trim() && !n.audios?.length;

/** M84: fixadas primeiro; depois, a ordem escolhida. Editar uma nota não muda o lugar dela. */
const byPinThenOrder = (a: Note, b: Note) => Number(b.pinned) - Number(a.pinned) || b.order - a.order || b.updatedAt.localeCompare(a.updatedAt);

/** M84: número de quem entra em cima da lista (nota nova, arquivada, trazida de volta ou que trocou de tipo). */
export const topOrder = (now: string): number => Date.parse(now) || 0;

/**
 * M84: `ids` é a lista na ordem nova (as que estão à vista). Elas trocam entre si os números que já tinham,
 * então as notas de fora (outra etiqueta) continuam onde estavam. Fixadas e soltas se acertam em separado.
 */
export function orderNotes(notes: Note[], ids: string[]): Note[] {
  const byId = new Map(notes.map((n) => [n.id, n]));
  const next = new Map<string, number>();
  for (const pinned of [true, false]) {
    const group = ids.map((id) => byId.get(id)).filter((n): n is Note => !!n && n.pinned === pinned);
    const slots = group.map((n) => n.order).sort((a, b) => b - a);
    for (let i = 1; i < slots.length; i++) if (slots[i] >= slots[i - 1]) slots[i] = slots[i - 1] - 0.001;
    group.forEach((n, i) => n.order !== slots[i] && next.set(n.id, slots[i]));
  }
  return next.size ? notes.map((n) => (next.has(n.id) ? { ...n, order: next.get(n.id)! } : n)) : notes;
}

/** Notas à vista (não arquivadas) que têm a etiqueta ('' = todas). */
export function visibleNotes(notes: Note[], tag = ''): Note[] {
  return notes.filter((n) => n.kind === 'nota' && !n.archived && (!tag || n.tags.includes(tag))).sort(byPinThenOrder);
}

/** Quantas notas (ou ideias) à vista há em cada etiqueta. */
export function tagCounts(notes: Note[], kind: NoteKind): Record<string, number> {
  const out: Record<string, number> = {};
  for (const n of notes) if (n.kind === kind && !n.archived) for (const t of n.tags) out[t] = (out[t] ?? 0) + 1;
  return out;
}

/** Ideias à vista, separadas por situação (só os grupos com algo). */
export function ideaGroups(notes: Note[], tag = ''): { status: IdeaStatus; label: string; items: Note[] }[] {
  const ideas = notes.filter((n) => n.kind === 'ideia' && !n.archived && (!tag || n.tags.includes(tag))).sort(byPinThenOrder);
  return IDEA_STATUSES.map((s) => ({ status: s.value, label: s.group, items: ideas.filter((n) => n.status === s.value) })).filter((g) => g.items.length);
}

/** Arquivados: ideias primeiro, depois notas; o que acabou de ser arquivado entra em cima. */
export function archived(notes: Note[]): { ideas: Note[]; notes: Note[] } {
  const all = notes.filter((n) => n.archived).sort(byPinThenOrder);
  return { ideas: all.filter((n) => n.kind === 'ideia'), notes: all.filter((n) => n.kind === 'nota') };
}

/** Tela onde a nota mora (para abrir pela busca). */
export const noteSection = (n: Note): string => (n.archived ? 'notasarq' : n.kind === 'ideia' ? 'ideias' : 'arquivo');

/** Trocar nota ↔ ideia: as etiquetas vão junto (a lista é uma só). */
export function switchKind(n: Note, now: string): Note {
  return { ...n, kind: n.kind === 'nota' ? 'ideia' : 'nota', status: 'nova', order: topOrder(now), updatedAt: now };
}

/** Apagar uma etiqueta tira ela das notas e ideias. */
export function dropTag(notes: Note[], name: string): Note[] {
  return notes.map((n) => (n.tags.includes(name) ? { ...n, ...setTag(n, name, false) } : n));
}

/** Renomear uma etiqueta leva as notas e ideias junto. */
export function renameTag(notes: Note[], from: string, to: string): Note[] {
  return notes.map((n) => (n.tags.includes(from) ? { ...n, ...withTags(n.tags.map((t) => (t === from ? to : t))) } : n));
}

// ---------- Parte 2: "Transformar em" ----------

export const BECOME: Record<BecomeKind, { label: string; done: string; where: string }> = {
  tarefa: { label: 'Tarefa', done: 'Virou tarefa', where: 'Agenda' },
  compromisso: { label: 'Compromisso', done: 'Virou compromisso', where: 'Agenda' },
  notebook: { label: 'Notebook', done: 'Virou notebook', where: 'Estudos' },
  lista: { label: 'Lista', done: 'Virou lista', where: 'Listas' },
  meta: { label: 'Meta', done: 'Virou meta', where: 'Evolução' },
};

/** Linhas do texto, sem marcadores de lista ("- ", "* ", "1. ", "[ ] "). */
export function linesOf(text: string): string[] {
  return text
    .split('\n')
    .map((l) => l.trim().replace(/^([-*•]|\d+[.)]|\[[ xX]?\])\s+/, '').replace(/^\[[ xX]?\]\s*/, '').trim())
    .filter(Boolean);
}

/** Título para o que vai ser criado: o da nota ou, sem ele, a primeira linha do texto. */
export function titleOf(n: Note): string {
  return n.title.trim() || linesOf(n.content)[0]?.slice(0, 80) || 'Sem título';
}

export interface BecomeOptions {
  kind: BecomeKind;
  /** Tarefa (prazo, opcional) e compromisso (dia, obrigatório). */
  date?: string | null;
  /** Compromisso: HH:MM ou vazio (dia todo). */
  time?: string;
  /** Lista: categoria escolhida. */
  categoryId?: string;
}

/** Cria a coisa nova no módulo dela e manda a nota para Arquivados, com o atalho. */
export function transformNote(d: AppData, noteId: string, o: BecomeOptions, id: string, now: string): AppData {
  const n = d.notes.find((x) => x.id === noteId);
  if (!n || n.became) return d;
  const title = titleOf(n);
  // Sem título, a primeira linha já virou o título e não se repete no texto.
  const body = n.title.trim() ? n.content.trim() : linesOf(n.content).slice(1).join('\n');
  let out = d;
  let made = id;
  if (o.kind === 'tarefa') {
    const t: Task = { id, title, notes: body, due: o.date || null, priority: 'media', tag: '', done: false, createdAt: now, doneAt: null };
    out = { ...d, tasks: [t, ...d.tasks] };
  } else if (o.kind === 'compromisso') {
    if (!o.date) return d;
    const e: CalendarEvent = { id, title, date: o.date, time: o.time ?? '', location: '', description: body };
    out = { ...d, events: [...d.events, e] };
  } else if (o.kind === 'notebook') {
    const nb = newNotebook(title, null, null, now);
    const page = { ...nb.pages[0], name: title, doc: body.trim() ? mdToDoc(body) : emptyDoc() };
    made = nb.id;
    out = { ...d, study: { ...d.study, notebooks: [{ ...nb, pages: [page], log: [{ at: now, text: 'Criado a partir de uma nota' }] }, ...d.study.notebooks] } };
  } else if (o.kind === 'lista') {
    const cat = d.listCategories.find((c) => c.id === o.categoryId) ?? d.listCategories[0];
    if (!cat) return d;
    const list = newList(title, cat.id);
    const lines = n.title.trim() ? linesOf(n.content) : linesOf(n.content).slice(1);
    made = list.id;
    out = { ...d, lists: [{ ...list, items: lines.map((text) => newItem({ text })) }, ...d.lists] };
  } else {
    const g = { ...newCareerGoal(now), title, note: body };
    made = g.id;
    out = { ...d, career: { ...d.career, goals: [g, ...d.career.goals] } };
  }
  return markBecame(out, noteId, o.kind, made, now);
}

/** A nota virou outra coisa: vai para Arquivados, com o atalho para o que foi criado. */
export const markBecame = (d: AppData, noteId: string, kind: BecomeKind, made: string, now: string): AppData => ({
  ...d,
  notes: d.notes.map((x) => (x.id === noteId ? { ...x, archived: true, pinned: false, became: { kind, id: made }, order: topOrder(now), updatedAt: now } : x)),
});

/** Desfazer do "Transformar em": o que foi criado sai e a nota volta como era (`was`). */
export function undoBecome(d: AppData, was: Note): AppData {
  const b = d.notes.find((x) => x.id === was.id)?.became;
  if (!b) return d;
  const others = <T extends { id: string }>(list: T[]) => list.filter((x) => x.id !== b.id);
  const back: AppData = { ...d, notes: d.notes.map((x) => (x.id === was.id ? was : x)) };
  switch (b.kind) {
    case 'tarefa':
      return { ...back, tasks: others(d.tasks) };
    case 'compromisso':
      return { ...back, events: others(d.events) };
    case 'notebook':
      return { ...back, study: { ...d.study, notebooks: others(d.study.notebooks) } };
    case 'lista':
      return { ...back, lists: others(d.lists) };
    case 'meta':
      return { ...back, career: { ...d.career, goals: others(d.career.goals) } };
  }
}

/** Endereço para abrir o que a nota virou; null se já foi apagado lá. */
export function becameRoute(d: AppData, b: NonNullable<Note['became']>): string | null {
  switch (b.kind) {
    case 'tarefa':
      return d.tasks.some((t) => t.id === b.id) ? 'tarefas' : null;
    case 'compromisso':
      return d.events.some((e) => e.id === b.id) ? 'agenda' : null;
    case 'notebook':
      return d.study.notebooks.some((x) => x.id === b.id) ? `estudos/notebook/${b.id}` : null;
    case 'lista':
      return d.lists.some((l) => l.id === b.id) ? `listas/${b.id}` : null;
    case 'meta':
      return d.career.goals.some((g) => g.id === b.id) ? 'objetivos' : null;
  }
}

// ---------- M51: cor e caixinhas · M52: lembrar mais tarde ----------

export { NOTE_COLORS, fixColor } from './noteColors.ts';

/** Item marcado começa com "[x] "; os outros são texto puro (a busca continua achando o texto). */
const DONE = /^\[[xX]\]\s?/;
export interface CheckItem { i: number; text: string; done: boolean }

/** Itens de uma nota com caixinhas (cada linha é um item; linhas vazias não contam). */
export function checkItems(content: string): CheckItem[] {
  return content.split('\n').map((l, i) => ({ i, text: l.replace(DONE, ''), done: DONE.test(l) })).filter((x) => x.text.trim() || x.done);
}

const lineOf = (text: string, done: boolean) => (done ? `[x] ${text}` : text);
const editLines = (content: string, fn: (lines: string[]) => string[]) => fn(content.split('\n')).join('\n');

export const toggleItem = (content: string, i: number) =>
  editLines(content, (ls) => ls.map((l, k) => (k === i ? (DONE.test(l) ? l.replace(DONE, '') : `[x] ${l}`) : l)));
export const setItemText = (content: string, i: number, text: string) =>
  editLines(content, (ls) => ls.map((l, k) => (k === i ? lineOf(text.replace(/\n/g, ' '), DONE.test(l)) : l)));
/** Novo item logo depois da linha i (-1 = no fim). Devolve o texto e a linha do item novo. */
export function addItem(content: string, after = -1, text = ''): { content: string; line: number } {
  const ls = content === '' ? [] : content.split('\n');
  const at = after < 0 || after >= ls.length ? ls.length : after + 1;
  ls.splice(at, 0, text);
  return { content: ls.join('\n'), line: at };
}
export const removeItem = (content: string, i: number) => editLines(content, (ls) => ls.filter((_, k) => k !== i));

/** Texto → caixinhas: cada linha vira um item (tirando "- ", "1. ", "[ ] "). */
export function toChecklist(content: string): string {
  return content
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => (DONE.test(l) ? `[x] ${l.replace(DONE, '').trim()}` : l.replace(/^([-*•]|\d+[.)]|\[\s?\])\s*/, '')))
    .join('\n');
}
/** Caixinhas → texto: some a marcação. */
export const fromChecklist = (content: string) => content.split('\n').map((l) => l.replace(DONE, '')).join('\n');

/** Começo da nota no cartão: itens que faltam (até `max`) e quantos já foram marcados. */
export function notePreview(n: Note, max = 6): { text: string; open: string[]; done: number } {
  if (!n.checklist) return { text: n.content.trim(), open: [], done: 0 };
  const items = checkItems(n.content);
  return { text: '', open: items.filter((x) => !x.done).slice(0, max).map((x) => x.text), done: items.filter((x) => x.done).length };
}

/** Atalhos do sino. `now` em hora local. "Ainda hoje" só antes das 17h. */
export function remindPresets(now: Date): { label: string; at: string }[] {
  const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const day = (plus: number) => { const d = new Date(now); d.setDate(d.getDate() + plus); return iso(d); };
  const toSat = ((6 - now.getDay() + 7) % 7) || 7;
  const out: { label: string; at: string }[] = [];
  if (now.getHours() < 17) out.push({ label: 'Ainda hoje, mais tarde', at: `${day(0)}T18:00` });
  out.push({ label: 'Amanhã de manhã', at: `${day(1)}T08:00` });
  if (toSat > 1) out.push({ label: 'Próximo sábado', at: `${day(toSat)}T08:00` });
  return out;
}

const WEEK = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
/** "Hoje, 18:00" · "Amanhã, 08:00" · "Sáb, 12 dez, 08:00". */
export function formatRemind(at: string, today: string): string {
  const [date, time] = at.split('T');
  const diff = Math.round((Date.parse(`${date}T12:00:00Z`) - Date.parse(`${today}T12:00:00Z`)) / 864e5);
  if (diff === 0) return `Hoje, ${time}`;
  if (diff === 1) return `Amanhã, ${time}`;
  const d = new Date(`${date}T12:00:00Z`);
  const w = WEEK[d.getUTCDay()];
  return `${w[0].toUpperCase()}${w.slice(1)}, ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}, ${time}`;
}

/** M90: a data curta no alto da nota: "Editada 14:03" (hoje), "Editada 28 de dez" ou "Editada 28/12/2025" (outro ano). */
export function editedLabel(iso: string, now: Date): string {
  const d = new Date(iso);
  const two = (x: number) => String(x).padStart(2, '0');
  if (d.toDateString() === now.toDateString()) return `Editada ${two(d.getHours())}:${two(d.getMinutes())}`;
  if (d.getFullYear() === now.getFullYear()) return `Editada ${d.getDate()} de ${MONTHS[d.getMonth()]}`;
  return `Editada ${two(d.getDate())}/${two(d.getMonth() + 1)}/${d.getFullYear()}`;
}

export const reminderEventId = (noteId: string) => `nr-${noteId}`;

/** Liga (at = "AAAA-MM-DDTHH:MM") ou tira (null) o lembrete: vira um compromisso com 🔔 na Agenda e no Google Agenda. */
export function setNoteReminder(d: AppData, noteId: string, at: string | null): AppData {
  const n = d.notes.find((x) => x.id === noteId);
  if (!n) return d;
  const eid = reminderEventId(noteId);
  const events = d.events.filter((e) => e.id !== eid);
  const notes = d.notes.map((x) => (x.id === noteId ? { ...x, remindAt: at ?? '' } : x));
  if (!at) return { ...d, notes, events };
  const [date, time] = at.split('T');
  const ev: CalendarEvent = { id: eid, title: `🔔 ${titleOf(n)}`, date, time, location: '', description: '', remind: true, origin: `${noteSection(n)}/abrir-${n.id}` };
  return { ...d, notes, events: [...events, ev] };
}

/** Lembrete da nota com o título e o endereço de agora (depois de renomear, arquivar ou virar ideia). */
export function syncNoteReminder(d: AppData, noteId: string): AppData {
  const n = d.notes.find((x) => x.id === noteId);
  const eid = reminderEventId(noteId);
  if (!n) return d.events.some((e) => e.id === eid) ? { ...d, events: d.events.filter((e) => e.id !== eid) } : d;
  const ev = d.events.find((e) => e.id === eid);
  if (!ev || !n.remindAt) return d;
  const title = `🔔 ${titleOf(n)}`;
  const origin = `${noteSection(n)}/abrir-${n.id}`;
  return ev.title === title && ev.origin === origin ? d : { ...d, events: d.events.map((e) => (e.id === eid ? { ...e, title, origin } : e)) };
}
