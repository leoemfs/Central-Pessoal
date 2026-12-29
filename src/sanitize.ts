/**
 * Conferência dos registros ao abrir os dados (C3).
 * Cada registro é consertado quando dá (campos que faltam ganham um valor padrão)
 * ou separado quando falta o essencial (ex.: despesa sem valor ou sem data).
 * Os separados não somem: ficam guardados em `legacy.descartados` e vão junto no backup.
 */
import { normalizeAudios } from './audio.ts';
import { fixColor } from './noteColors.ts';
import { fixTags } from './noteTags.ts';
import { fixDoc } from './richText.ts';
import type { CalendarEvent, Category, CreditCard, Expense, EventSeries, ExpenseSeries, Income, IncomeSeries, JournalEntry, Note, Task } from './types.ts';

type Rec = Record<string, unknown>;

const DATE = /^\d{4}-\d{2}-\d{2}/;
const MONTH = /^\d{4}-\d{2}$/;
const str = (x: unknown, fallback = ''): string => (typeof x === 'string' ? x : fallback);
const strOrNull = (x: unknown): string | null => (typeof x === 'string' && x !== '' ? x : null);
const num = (x: unknown): number | null => (typeof x === 'number' && Number.isFinite(x) ? x : null);
const intOrNull = (x: unknown): number | null => (typeof x === 'number' && Number.isInteger(x) && x > 0 ? x : null);
const isDate = (x: unknown): x is string => typeof x === 'string' && DATE.test(x) && !Number.isNaN(Date.parse(x.slice(0, 10)));
const day = (x: unknown, fallback: number): number => (typeof x === 'number' && Number.isInteger(x) && x >= 1 && x <= 31 ? x : fallback);
const oneOf = <T extends string>(x: unknown, options: readonly T[], fallback: T): T => (options.includes(x as T) ? (x as T) : fallback);
const stamp = (x: unknown, now: string): string => (typeof x === 'string' && x !== '' ? x : now);
const isRec = (x: unknown): x is Rec => typeof x === 'object' && x !== null && !Array.isArray(x);

const METHODS = ['pix', 'debito', 'dinheiro', 'boleto', 'cartao', 'vale'] as const;

export function fixExpense(r: Rec, now: string): Expense | null {
  const amount = num(r.amount);
  if (amount === null || !isDate(r.dueDate)) return null;
  let method = oneOf(r.method, METHODS, 'pix');
  const cardId = strOrNull(r.cardId);
  const voucherId = strOrNull(r.voucherId);
  if (method === 'cartao' && !cardId) method = 'pix';
  if (method === 'vale' && !voucherId) method = 'pix';
  const onCard = method === 'cartao';
  return {
    ...(r as object),
    id: r.id as string,
    kind: oneOf(r.kind, ['avulsa', 'fixa', 'parcelada'] as const, 'avulsa'),
    seriesId: strOrNull(r.seriesId),
    installment: intOrNull(r.installment),
    installments: intOrNull(r.installments),
    description: str(r.description, 'Sem descrição'),
    categoryId: str(r.categoryId),
    amount,
    method,
    cardId: onCard ? cardId : null,
    dueDate: r.dueDate,
    purchaseDate: onCard ? (isDate(r.purchaseDate) ? r.purchaseDate : r.dueDate) : null,
    invoiceMonth: onCard ? (typeof r.invoiceMonth === 'string' && MONTH.test(r.invoiceMonth) ? r.invoiceMonth : r.dueDate.slice(0, 7)) : null,
    paidAt: strOrNull(r.paidAt),
    createdAt: stamp(r.createdAt, now),
    updatedAt: stamp(r.updatedAt, now),
    voucherId: method === 'vale' ? voucherId : null,
    ...(r.listId !== undefined ? { listId: strOrNull(r.listId) } : {}),
  } as Expense;
}

export function fixExpenseSeries(r: Rec, now: string): ExpenseSeries | null {
  const amount = num(r.amount);
  if (amount === null || !isDate(r.startDate)) return null;
  let method = oneOf(r.method, METHODS, 'pix');
  const cardId = strOrNull(r.cardId);
  if (method === 'cartao' && !cardId) method = 'pix';
  return {
    ...(r as object),
    id: r.id as string,
    kind: oneOf(r.kind, ['fixa', 'parcelada'] as const, 'fixa'),
    description: str(r.description, 'Sem descrição'),
    categoryId: str(r.categoryId),
    amount,
    method,
    cardId: method === 'cartao' ? cardId : null,
    startDate: r.startDate,
    count: intOrNull(r.count),
    generated: typeof r.generated === 'number' && r.generated >= 0 ? Math.floor(r.generated) : 0,
    createdAt: stamp(r.createdAt, now),
    invoiceMonth: method === 'cartao' && typeof r.invoiceMonth === 'string' && MONTH.test(r.invoiceMonth) ? r.invoiceMonth : null,
  } as ExpenseSeries;
}

export function fixCard(r: Rec, now: string): CreditCard {
  const limit = num(r.limit);
  return {
    ...(r as object),
    id: r.id as string,
    name: str(r.name) || 'Cartão',
    closingDay: day(r.closingDay, 1),
    dueDay: day(r.dueDay, 10),
    limit: limit !== null && limit > 0 ? limit : null,
    color: str(r.color) || '#94a3b8',
    paidInvoices: isRec(r.paidInvoices) ? (Object.fromEntries(Object.entries(r.paidInvoices).filter((e) => typeof e[1] === 'string')) as Record<string, string>) : {},
    invoiceAccounts: isRec(r.invoiceAccounts) ? (Object.fromEntries(Object.entries(r.invoiceAccounts).filter((e) => typeof e[1] === 'string')) as Record<string, string>) : {},
    paidAmounts: isRec(r.paidAmounts) ? (Object.fromEntries(Object.entries(r.paidAmounts).filter((e) => typeof e[1] === 'number' && Number.isFinite(e[1]) && e[1] >= 0)) as Record<string, number>) : {},
    createdAt: stamp(r.createdAt, now),
  } as CreditCard;
}

export function fixIncome(r: Rec, now: string): Income | null {
  const amount = num(r.amount);
  if (amount === null || !isDate(r.date)) return null;
  return {
    ...(r as object),
    id: r.id as string,
    seriesId: strOrNull(r.seriesId),
    installment: intOrNull(r.installment),
    description: str(r.description, 'Sem descrição'),
    sourceId: str(r.sourceId),
    amount,
    date: r.date,
    receivedAt: strOrNull(r.receivedAt),
    createdAt: stamp(r.createdAt, now),
    updatedAt: stamp(r.updatedAt, now),
    voucherId: strOrNull(r.voucherId),
  } as Income;
}

export function fixIncomeSeries(r: Rec, now: string): IncomeSeries | null {
  const amount = num(r.amount);
  if (amount === null || !isDate(r.startDate)) return null;
  return {
    ...(r as object),
    id: r.id as string,
    description: str(r.description, 'Sem descrição'),
    sourceId: str(r.sourceId),
    amount,
    startDate: r.startDate,
    count: intOrNull(r.count),
    generated: typeof r.generated === 'number' && r.generated >= 0 ? Math.floor(r.generated) : 0,
    createdAt: stamp(r.createdAt, now),
  } as IncomeSeries;
}

const BECOME_KINDS = ['tarefa', 'compromisso', 'notebook', 'lista', 'meta'];
function fixBecame(x: unknown): Note['became'] {
  const b = x as { kind?: unknown; id?: unknown } | null;
  return b && typeof b === 'object' && typeof b.kind === 'string' && BECOME_KINDS.includes(b.kind) && typeof b.id === 'string' && b.id
    ? { kind: b.kind as NonNullable<Note['became']>['kind'], id: b.id }
    : null;
}

export function fixNote(r: Rec, now: string): Note {
  return {
    ...(r as object),
    id: r.id as string,
    title: str(r.title),
    content: str(r.content),
    pinned: r.pinned === true,
    updatedAt: stamp(r.updatedAt, now),
    kind: r.kind === 'ideia' ? 'ideia' : 'nota',
    ...fixTags(r.tags, r.category),
    status: r.status === 'pensando' || r.status === 'guardada' ? r.status : 'nova',
    archived: r.archived === true,
    became: fixBecame(r.became),
    color: fixColor(r.color),
    checklist: r.checklist === true,
    remindAt: typeof r.remindAt === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(r.remindAt) ? r.remindAt : '',
    doc: fixDoc(r.doc),
    audios: normalizeAudios(r.audios),
    // M84: nota de antes da ordem escolhida fica onde estava (a mais recente em cima).
    order: typeof r.order === 'number' && Number.isFinite(r.order) ? r.order : Date.parse(stamp(r.updatedAt, now)) || 0,
  } as Note;
}

export function fixJournal(r: Rec, now: string): JournalEntry {
  const createdAt = isDate(r.createdAt) ? r.createdAt : isDate(r.updatedAt) ? r.updatedAt : now;
  return {
    ...(r as object),
    id: r.id as string,
    createdAt,
    title: str(r.title),
    summary: str(r.summary),
    content: str(r.content),
    tag: str(r.tag),
    prompt: str(r.prompt),
    color: fixColor(r.color),
    // N17.5b: com quem foi o dia (ids de Pessoas).
    people: Array.isArray(r.people) ? [...new Set(r.people.filter((x): x is string => typeof x === 'string' && x !== ''))].slice(0, 30) : [],
    photos: Array.isArray(r.photos)
      ? r.photos
          .filter((p): p is Rec => typeof p === 'object' && p !== null && typeof (p as Rec).id === 'string' && (p as Rec).id !== '')
          .map((p) => ({ id: p.id as string, type: str(p.type) || 'image/jpeg', w: Number(p.w) || 0, h: Number(p.h) || 0 }))
      : [],
    audios: normalizeAudios(r.audios),
    doc: fixDoc(r.doc),
    updatedAt: stamp(r.updatedAt, createdAt),
  } as JournalEntry;
}

/** I7: `from` só vale como texto. */
function dropBadFrom(x: { from?: unknown }) {
  if ('from' in x && (typeof x.from !== 'string' || !x.from)) delete x.from;
}

export function fixTask(r: Rec, now: string): Task {
  const t = {
    ...(r as object),
    id: r.id as string,
    title: str(r.title) || 'Sem título',
    notes: str(r.notes),
    due: isDate(r.due) ? r.due : null,
    priority: oneOf(r.priority, ['baixa', 'media', 'alta'] as const, 'media'),
    tag: str(r.tag),
    done: r.done === true,
    createdAt: stamp(r.createdAt, now),
    doneAt: strOrNull(r.doneAt),
    remind: r.remind === true,
  } as Task;
  if ('origin' in t && (typeof t.origin !== 'string' || !t.origin)) delete t.origin;
  if ('step' in t && (typeof t.step !== 'string' || !t.step)) delete t.step;
  if ('goalId' in t && (typeof t.goalId !== 'string' || !t.goalId)) delete t.goalId;
  if ('repeat' in t && t.repeat !== null) {
    const p = (typeof t.repeat === 'object' ? t.repeat : {}) as unknown as Rec;
    // M77: sem o dia ou sem o código, não dá para saber quando é a próxima.
    if (isDate(p.start) && isDate(p.day) && typeof p.serie === 'string' && p.serie) {
      t.repeat = { serie: p.serie, freq: oneOf(p.freq, ['semana', 'mes', 'ano'] as const, 'mes'), start: p.start, until: isDate(p.until) ? p.until : null, day: p.day, next: strOrNull(p.next) || null };
    } else delete t.repeat;
  }
  dropBadFrom(t);
  return t;
}

export function fixEvent(r: Rec): CalendarEvent | null {
  if (!isDate(r.date)) return null;
  const e = {
    ...(r as object),
    id: r.id as string,
    title: str(r.title) || 'Sem título',
    date: r.date,
    time: typeof r.time === 'string' && /^\d{2}:\d{2}$/.test(r.time) ? r.time : '',
    location: str(r.location),
    description: str(r.description),
    remind: r.remind !== false,
    people: Array.isArray(r.people) ? [...new Set((r.people as unknown[]).filter((x): x is string => typeof x === 'string' && !!x))] : [],
  } as CalendarEvent;
  dropBadFrom(e);
  return e;
}

/** M5: a regra de um compromisso que se repete. */
export function fixEventSeries(r: Rec): EventSeries | null {
  if (!isDate(r.start)) return null;
  const texts = (x: unknown) => (Array.isArray(x) ? [...new Set((x as unknown[]).filter((v): v is string => typeof v === 'string' && !!v))] : []);
  const e = {
    ...(r as object),
    id: r.id as string,
    freq: r.freq === 'mes' || r.freq === 'ano' ? r.freq : 'semana',
    start: r.start,
    until: isDate(r.until) ? r.until : null,
    skip: texts(r.skip),
    title: str(r.title) || 'Sem título',
    time: typeof r.time === 'string' && /^\d{2}:\d{2}$/.test(r.time) ? r.time : '',
    location: str(r.location),
    description: str(r.description),
    remind: r.remind !== false,
    people: texts(r.people),
  } as EventSeries;
  dropBadFrom(e);
  return e;
}

export function fixCategory(r: Rec): Category {
  return { ...(r as object), id: r.id as string, name: str(r.name) || 'Sem nome', icon: str(r.icon) || 'tag', color: str(r.color) || '#94a3b8' } as Category;
}

/** Confere uma lista: devolve os registros bons (consertados) e os separados. */
export function sanitizeList<T>(items: unknown[], fix: (r: Rec, now: string) => T | null, now: string): { ok: T[]; bad: unknown[] } {
  const ok: T[] = [];
  const bad: unknown[] = [];
  for (const item of items) {
    const fixed = isRec(item) ? fix(item, now) : null;
    if (fixed) ok.push(fixed);
    else bad.push(item);
  }
  return { ok, bad };
}
