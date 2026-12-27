/**
 * M81: Quero aprender (Biblioteca de Estudos): temas soltos que a pessoa quer conhecer, separados pelo motivo.
 * Regras puras: guardar, filtrar, dizer o que já começou, motivos (criar, renomear, apagar) e sugestões.
 * O tema não gera aviso: fica guardado até a pessoa começar por um curso, um notebook ou um horário na Semana.
 */
import type { StudyData, StudyWish } from './types.ts';
import { slug } from './estudosCatalogo.ts';
import { webUrl } from './links.ts';

/** Motivos iniciais; a pessoa cria, renomeia e apaga. */
export const WISH_CATS = ['Curiosidade', 'Profissional', 'Pessoal'];

const isRec = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const str = (x: unknown) => (typeof x === 'string' ? x : '');
const orNull = (x: unknown) => (typeof x === 'string' && x ? x : null);

export function normalizeWishes(raw: unknown, now: string): StudyWish[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((w) => isRec(w) && typeof w.id === 'string')
    .map((w) => ({
      id: w.id as string,
      title: str(w.title).trim() || 'Tema',
      cat: str(w.cat).trim(),
      why: str(w.why),
      book: str(w.book),
      url: str(w.url),
      notebookId: orNull(w.notebookId),
      doneAt: orNull(w.doneAt),
      createdAt: str(w.createdAt) || now,
    }));
}

/** Ausente = os motivos iniciais; lista vazia continua vazia (a pessoa apagou todos). */
export function normalizeWishCats(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [...WISH_CATS];
  return [...new Set(raw.map((c) => str(c).trim()).filter(Boolean))];
}

/** Nome para comparar: sem acento nem maiúscula, mas "C++" e "C#" continuam diferentes. */
const key = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();

export type WishForm = Pick<StudyWish, 'title' | 'cat' | 'why' | 'book' | 'url'>;

/** Link digitado sem https:// ganha o começo; o que não é site fica como texto (e não vira link). */
export const wishUrl = (raw: string): string => (raw.includes('.') && webUrl(raw)) || raw.trim();

/** O nome do motivo como já existe na lista (sem criar "curiosidade" ao lado de "Curiosidade"). */
const sameReason = (cats: string[], name: string) => cats.find((c) => key(c) === key(name)) ?? name.trim();
const withReason = (cats: string[], cat: string) => (cat && !cats.includes(cat) ? [...cats, cat] : cats);

const clean = (study: StudyData, f: WishForm): WishForm => ({ title: f.title.trim(), cat: sameReason(study.wishCats, f.cat), why: f.why.trim(), book: f.book.trim(), url: wishUrl(f.url) });

/** Um tema com este nome (aberto ou já aprendido). `except` = o que está sendo editado. */
export const findWish = (study: Pick<StudyData, 'wishes'>, title: string, except = '') => study.wishes.find((w) => w.id !== except && key(w.title) === key(title));

/** Guarda no topo. Sem nome, ou com um nome que já está na lista, nada muda. */
export function addWish(study: StudyData, form: WishForm, id: string, now: string): StudyData {
  const f = clean(study, form);
  if (!f.title || findWish(study, f.title)) return study;
  return { ...study, wishes: [{ ...f, id, notebookId: null, doneAt: null, createdAt: now }, ...study.wishes], wishCats: withReason(study.wishCats, f.cat) };
}

export function editWish(study: StudyData, id: string, form: WishForm): StudyData {
  const f = clean(study, form);
  return { ...study, wishes: study.wishes.map((w) => (w.id === id ? { ...w, ...f, title: f.title || w.title } : w)), wishCats: withReason(study.wishCats, f.cat) };
}

export const patchWish = (study: StudyData, id: string, p: Partial<StudyWish>): StudyData => ({ ...study, wishes: study.wishes.map((w) => (w.id === id ? { ...w, ...p } : w)) });
export const removeWish = (study: StudyData, id: string): StudyData => ({ ...study, wishes: study.wishes.filter((w) => w.id !== id) });

/** Temas de um motivo ('todos' = tudo), com os já aprendidos à parte (o mais recente primeiro). */
export function wishLists(study: Pick<StudyData, 'wishes'>, cat: string) {
  const list = study.wishes.filter((w) => cat === 'todos' || w.cat === cat);
  return { open: list.filter((w) => !w.doneAt), done: list.filter((w) => w.doneAt).sort((a, b) => b.doneAt!.localeCompare(a.doneAt!)) };
}

/** Fichas do topo: Todos + cada motivo, contando só o que falta aprender. */
export function wishChips(study: Pick<StudyData, 'wishes' | 'wishCats'>): { value: string; count: number }[] {
  const open = study.wishes.filter((w) => !w.doneAt);
  return [{ value: 'todos', count: open.length }, ...study.wishCats.map((c) => ({ value: c, count: open.filter((w) => w.cat === c).length }))];
}

/** O que a pessoa já começou deste tema, para o selo da lista. O horário vale até ser feito ou o dia passar. */
export function wishStarted(study: Pick<StudyData, 'notebooks' | 'packs' | 'schedule'>, w: StudyWish, today: string) {
  const me = slug(w.title);
  // O nome do curso vem da IA: vale quando traz o tema inteiro ("Geopolítica do zero"), não um pedaço de palavra.
  const pack = me ? study.packs.find((p) => `-${slug(p.name)}-`.includes(`-${me}-`)) : undefined;
  const slot = study.schedule.slots.filter((s) => !s.done && !s.topicId && s.date >= today && key(s.title) === key(w.title)).sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))[0];
  return { notebookId: study.notebooks.some((n) => n.id === w.notebookId) ? w.notebookId : null, pack, slot };
}
export function wishBadge(study: Pick<StudyData, 'notebooks' | 'packs' | 'schedule'>, w: StudyWish, today: string): string {
  const s = wishStarted(study, w, today);
  return s.pack ? 'Curso' : s.notebookId ? 'Notebook' : s.slot ? 'Na Semana' : '';
}

/** A linha de baixo do cartão: o livro, ou o porquê, ou nada. */
export const wishLine = (w: Pick<StudyWish, 'book' | 'why'>) => (w.book ? `Livro: ${w.book}` : w.why);

/** Livro da estante com o nome do livro indicado (com ou sem subtítulo). */
export function wishBook(study: Pick<StudyData, 'books'>, w: Pick<StudyWish, 'book'>) {
  const me = slug(w.book);
  return me ? study.books.find((b) => slug(b.title) === me || slug(b.title).startsWith(`${me}-`)) : undefined;
}

// ---------- Motivos ----------

export function addReason(study: StudyData, name: string): StudyData {
  const n = name.trim();
  return !n || study.wishCats.some((c) => key(c) === key(n)) ? study : { ...study, wishCats: [...study.wishCats, n] };
}

/** Renomear para um motivo que já existe junta os dois. */
export function renameReason(study: StudyData, from: string, to: string): StudyData {
  if (!to.trim()) return study;
  const name = sameReason(study.wishCats.filter((c) => c !== from), to);
  return { ...study, wishCats: [...new Set(study.wishCats.map((c) => (c === from ? name : c)))], wishes: study.wishes.map((w) => (w.cat === from ? { ...w, cat: name } : w)) };
}

/** Apagar o motivo não apaga os temas: eles ficam sem motivo, em Todos. */
export const removeReason = (study: StudyData, name: string): StudyData => ({ ...study, wishCats: study.wishCats.filter((c) => c !== name), wishes: study.wishes.map((w) => (w.cat === name ? { ...w, cat: '' } : w)) });

// ---------- Sugestões ----------

/** Temas para começar a lista (das imagens do Leonardo, 27/12). Jeito de pensar ou agir fica em Crescer. */
export const WISH_IDEAS: WishForm[] = [
  { title: 'Geopolítica', cat: 'Curiosidade', why: 'Entender as notícias do mundo.', book: 'Prisioneiros da geografia', url: '' },
  { title: 'Neuroplasticidade', cat: 'Curiosidade', why: 'Como o cérebro muda com o que a gente pratica.', book: 'O cérebro que se transforma', url: '' },
  { title: 'Epigenética', cat: 'Curiosidade', why: 'Como o jeito de viver influencia os genes.', book: 'O gene', url: '' },
  { title: 'Vendas', cat: 'Profissional', why: 'Contar histórias e pensar no cliente.', book: '', url: '' },
  { title: 'Educação financeira', cat: 'Pessoal', why: 'Cuidar melhor do dinheiro.', book: 'Pai rico, pai pobre', url: '' },
];
export const wishIdeas = (study: Pick<StudyData, 'wishes'>): WishForm[] => WISH_IDEAS.filter((i) => !findWish(study, i.title));
