/**
 * M71c: livros da Biblioteca (aba Livros). Regras puras: estante, progresso, marcas de página.
 * O arquivo (PDF ou EPUB) fica só no aparelho (`livro:<id>` no IndexedDB), fora do backup e da sincronização:
 * o backup leva a ficha, o progresso e as marcas. Num aparelho sem o arquivo, a tela pede para anexar de novo.
 */
import type { BookMark, BookStatus, StudyBook } from './types.ts';

type Rec = Record<string, unknown>;
const isRec = (x: unknown): x is Rec => typeof x === 'object' && x !== null && !Array.isArray(x);
const num = (x: unknown, d = 0) => (typeof x === 'number' && Number.isFinite(x) ? x : d);
const str = (x: unknown, d = '') => (typeof x === 'string' ? x : d);

export const BOOK_STATUS: { value: BookStatus; label: string }[] = [
  { value: 'lendo', label: 'Lendo' },
  { value: 'quero', label: 'Quero ler' },
  { value: 'lido', label: 'Lidos' },
];

/** Chave do arquivo do livro no aparelho. */
export const bookFileKey = (id: string) => `livro:${id}`;

/** Tipo do arquivo pelo nome (ou pelo tipo do navegador). */
export function bookKind(name: string, type = ''): 'pdf' | 'epub' | null {
  if (/\.pdf$/i.test(name) || type === 'application/pdf') return 'pdf';
  if (/\.epub$/i.test(name) || type === 'application/epub+zip') return 'epub';
  return null;
}

/** Título a partir do nome do arquivo: sem extensão, sem _ e - soltos. */
export function titleFromFile(name: string): string {
  return name.replace(/\.(pdf|epub)$/i, '').replace(/[_]+/g, ' ').replace(/\s+-\s+|\s{2,}/g, ' ').trim() || 'Livro';
}

export function normalizeBooks(raw: unknown): StudyBook[] {
  if (!Array.isArray(raw)) return [];
  const now = new Date().toISOString();
  return raw.filter((b): b is Rec => isRec(b) && typeof b.id === 'string').map((b) => {
    const total = Math.max(0, Math.floor(num(b.total)));
    const pos = Math.max(0, Math.floor(num(b.pos)));
    return {
      id: b.id as string,
      title: str(b.title, 'Livro') || 'Livro',
      author: str(b.author),
      kind: b.kind === 'epub' ? 'epub' : 'pdf',
      cat: str(b.cat).trim(),
      status: b.status === 'lendo' || b.status === 'lido' ? b.status : 'quero',
      pos: total ? Math.min(pos, total - 1) : pos,
      frac: Math.min(1, Math.max(0, num(b.frac))),
      total,
      fileName: str(b.fileName),
      size: Math.max(0, num(b.size)),
      marks: (Array.isArray(b.marks) ? b.marks : [])
        .filter((m): m is Rec => isRec(m) && typeof m.pos === 'number')
        .map((m) => ({ pos: Math.max(0, Math.floor(m.pos as number)), label: str(m.label), at: str(m.at, now) }))
        .sort((a, c) => a.pos - c.pos),
      addedAt: str(b.addedAt, now),
      readAt: typeof b.readAt === 'string' ? b.readAt : null,
    };
  });
}

export function newBook(p: { id: string; title: string; author?: string; kind: 'pdf' | 'epub'; cat?: string; status?: BookStatus; fileName: string; size: number }, now = new Date().toISOString()): StudyBook {
  return { id: p.id, title: p.title.trim() || 'Livro', author: (p.author ?? '').trim(), kind: p.kind, cat: (p.cat ?? '').trim(), status: p.status ?? 'quero', pos: 0, frac: 0, total: 0, fileName: p.fileName, size: p.size, marks: [], addedAt: now, readAt: null };
}

/** Porcentagem lida (0 a 100). Lido = 100. */
export function bookPct(b: StudyBook): number {
  if (b.status === 'lido') return 100;
  if (!b.total) return 0;
  const done = b.kind === 'epub' ? b.pos + b.frac : b.pos + 1;
  return Math.min(100, Math.round((done / b.total) * 100));
}

/** Onde parou, em palavras: "Página 12 de 300", "Capítulo 3 de 20". */
export function bookWhere(b: StudyBook): string {
  if (b.status === 'lido') return 'Lido';
  if (!b.total) return b.status === 'lendo' ? 'Lendo' : 'Ainda não aberto';
  return `${b.kind === 'pdf' ? 'Página' : 'Capítulo'} ${b.pos + 1} de ${b.total}`;
}

/** Fichas de filtro por cima da estante: Todos, Lendo, Quero ler, Lidos (com contagem). */
export function statusChips(books: StudyBook[]): { value: 'todos' | BookStatus; label: string; count: number }[] {
  return [{ value: 'todos' as const, label: 'Todos', count: books.length }, ...BOOK_STATUS.map((s) => ({ value: s.value, label: s.label, count: books.filter((b) => b.status === s.value).length }))];
}

export interface BookShelf {
  /** Nome da categoria; '' = Sem categoria. */
  cat: string;
  name: string;
  open: boolean;
  items: StudyBook[];
}

const ORDER: Record<BookStatus, number> = { lendo: 0, quero: 1, lido: 2 };

/**
 * Prateleiras por categoria, na ordem de `cats`; "Sem categoria" por último. Dentro: Lendo, Quero ler, Lidos,
 * e o mais recente primeiro. Com o filtro de situação, prateleira vazia some.
 */
export function bookShelves(books: StudyBook[], cats: string[], status: 'todos' | BookStatus = 'todos', shut: string[] = []): BookShelf[] {
  const list = books.filter((b) => status === 'todos' || b.status === status);
  const known = new Set(cats);
  const sort = (a: StudyBook, c: StudyBook) => ORDER[a.status] - ORDER[c.status] || (c.readAt ?? c.addedAt).localeCompare(a.readAt ?? a.addedAt);
  const out: BookShelf[] = cats.map((c) => ({ cat: c, name: c, open: !shut.includes(c), items: list.filter((b) => b.cat === c).sort(sort) }));
  const loose = list.filter((b) => !b.cat || !known.has(b.cat)).sort(sort);
  if (loose.length) out.push({ cat: '', name: cats.length ? 'Sem categoria' : 'Livros', open: !shut.includes(''), items: loose });
  return status === 'todos' ? out : out.filter((s) => s.items.length);
}

/**
 * Guarda onde a pessoa está. Quero ler vira Lendo ao passar da primeira página; chegar ao fim marca Lido.
 * `finished` = acabou de terminar (para o aviso).
 */
export function moveTo(b: StudyBook, pos: number, total: number, frac = 0, now = new Date().toISOString()): { book: StudyBook; finished: boolean } {
  const t = Math.max(1, Math.floor(total));
  const p = Math.min(t - 1, Math.max(0, Math.floor(pos)));
  const f = Math.min(1, Math.max(0, frac));
  const atEnd = t > 1 && p === t - 1 && (b.kind === 'pdf' || f >= 0.95);
  let status = b.status;
  if (status === 'quero' && (p > 0 || f > 0.05)) status = 'lendo';
  const finished = atEnd && status !== 'lido';
  if (finished) status = 'lido';
  return { book: { ...b, pos: p, total: t, frac: f, status, readAt: now }, finished };
}

/** Muda a situação à mão. Voltar para Quero ler zera o progresso só se ainda não abriu. */
export function setStatus(b: StudyBook, status: BookStatus): StudyBook {
  return { ...b, status };
}

export const hasMark = (b: StudyBook, pos: number) => b.marks.some((m) => m.pos === pos);

/** Põe ou tira a marca da página (ou capítulo) `pos`. */
export function toggleMark(b: StudyBook, pos: number, label = '', now = new Date().toISOString()): StudyBook {
  const marks: BookMark[] = hasMark(b, pos) ? b.marks.filter((m) => m.pos !== pos) : [...b.marks, { pos, label, at: now }].sort((a, c) => a.pos - c.pos);
  return { ...b, marks };
}

/** Categorias: criar (sem repetir), renomear (os livros vão junto) e excluir (livros voltam para Sem categoria). */
export function addCat(cats: string[], name: string): string[] {
  const n = name.trim();
  return !n || cats.some((c) => c.toLowerCase() === n.toLowerCase()) ? cats : [...cats, n];
}

export function renameCat(s: { books: StudyBook[]; bookCats: string[]; bookShut: string[] }, from: string, to: string) {
  const n = to.trim();
  if (!n || n === from || s.bookCats.some((c) => c !== from && c.toLowerCase() === n.toLowerCase())) return s;
  return {
    books: s.books.map((b) => (b.cat === from ? { ...b, cat: n } : b)),
    bookCats: s.bookCats.map((c) => (c === from ? n : c)),
    bookShut: s.bookShut.map((c) => (c === from ? n : c)),
  };
}

export function removeCat(s: { books: StudyBook[]; bookCats: string[]; bookShut: string[] }, name: string) {
  return { books: s.books.map((b) => (b.cat === name ? { ...b, cat: '' } : b)), bookCats: s.bookCats.filter((c) => c !== name), bookShut: s.bookShut.filter((c) => c !== name) };
}

export function moveCat(cats: string[], name: string, dir: -1 | 1): string[] {
  const i = cats.indexOf(name);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= cats.length) return cats;
  const out = [...cats];
  [out[i], out[j]] = [out[j], out[i]];
  return out;
}

/** Tamanho em palavras: "2,3 MB". */
export function sizeLabel(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1).replace('.', ',')} MB`;
}

// ---------- EPUB: caminhos dentro do arquivo ----------

/** Junta um caminho relativo (`../Text/c1.xhtml`) com a pasta do arquivo que o cita. */
export function resolvePath(from: string, href: string): string {
  const clean = decodeURIComponent(href.split('#')[0]);
  if (clean.startsWith('/')) return clean.slice(1);
  const parts = from.split('/').slice(0, -1);
  for (const p of clean.split('/')) {
    if (p === '..') parts.pop();
    else if (p && p !== '.') parts.push(p);
  }
  return parts.join('/');
}
