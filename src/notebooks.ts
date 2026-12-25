/**
 * M73: organizar Meus notebooks. Regras puras: capa (cor + ícone), categorias em prateleiras e fichas de filtro.
 * A troca grade/lista fica em `settings.asList` (`listView.ts`). As categorias são só dos notebooks (`study.nbCats`).
 */
import type { StudyNotebook } from './types.ts';

/** Cores da capa (id guardado; '' = sem cor, o visual de sempre). */
export const NB_COLORS: { id: string; name: string; hex: string }[] = [
  { id: 'verde', name: 'Verde', hex: '#22c55e' },
  { id: 'ciano', name: 'Ciano', hex: '#06b6d4' },
  { id: 'azul', name: 'Azul', hex: '#3b82f6' },
  { id: 'roxo', name: 'Roxo', hex: '#8b5cf6' },
  { id: 'rosa', name: 'Rosa', hex: '#ec4899' },
  { id: 'vermelho', name: 'Vermelho', hex: '#ef4444' },
  { id: 'laranja', name: 'Laranja', hex: '#f97316' },
  { id: 'amarelo', name: 'Amarelo', hex: '#eab308' },
];

/** Ícones da capa (nomes do `Icon`), com o nome lido em voz alta. O primeiro é o padrão. */
export const NB_ICONS: { id: string; name: string }[] = [
  { id: 'notebook', name: 'Caderno' },
  { id: 'book', name: 'Livro' },
  { id: 'cap', name: 'Formatura' },
  { id: 'globe', name: 'Idiomas' },
  { id: 'code', name: 'Programação' },
  { id: 'flask', name: 'Ciência' },
  { id: 'scale', name: 'Direito' },
  { id: 'stethoscope', name: 'Medicina' },
  { id: 'heartPulse', name: 'Saúde' },
  { id: 'briefcase', name: 'Trabalho' },
  { id: 'coins', name: 'Dinheiro' },
  { id: 'bars', name: 'Gráfico' },
  { id: 'bulb', name: 'Ideias' },
  { id: 'spark', name: 'Inteligência artificial' },
  { id: 'palette', name: 'Arte' },
  { id: 'music', name: 'Música' },
  { id: 'mic', name: 'Fala' },
  { id: 'notePen', name: 'Escrita' },
  { id: 'dumbbell', name: 'Treino' },
  { id: 'utensils', name: 'Cozinha' },
  { id: 'plane', name: 'Viagem' },
  { id: 'home', name: 'Casa' },
  { id: 'heart', name: 'Coração' },
  { id: 'star', name: 'Estrela' },
];

export const fixNbColor = (x: unknown): string => (typeof x === 'string' && NB_COLORS.some((c) => c.id === x) ? x : '');
/** O caderno é o padrão: guardado como ''. */
export const fixNbIcon = (x: unknown): string => (typeof x === 'string' && x !== NB_ICONS[0].id && NB_ICONS.some((i) => i.id === x) ? x : '');

/** Capa pronta para desenhar: cor em hexadecimal (null = sem cor) e nome do ícone. */
export function coverOf(n: Pick<StudyNotebook, 'color' | 'icon'>): { hex: string | null; icon: string } {
  return { hex: NB_COLORS.find((c) => c.id === n.color)?.hex ?? null, icon: fixNbIcon(n.icon) || NB_ICONS[0].id };
}

/** Notebook criado por um curso importado (o texto do curso mora nele). */
export const isCourseNotebook = (n: Pick<StudyNotebook, 'id'>) => /^pk-.+-nb$/.test(n.id);

export const LOOSE = 'livres';
export const COURSES = 'cursos';
/** Id da prateleira de uma categoria (não colide com `LOOSE` e `COURSES`). */
export const catId = (name: string) => `c:${name}`;

export interface NbShelf {
  /** `catId(nome)`, `LOOSE` ou `COURSES`. */
  id: string;
  /** Nome da categoria; null nas prateleiras automáticas. */
  cat: string | null;
  name: string;
  open: boolean;
  items: StudyNotebook[];
}

/**
 * Prateleiras na ordem de `cats`, depois os sem categoria e, por último, os notebooks dos cursos que não foram
 * postos em nenhuma categoria. Dentro, o mexido há menos tempo primeiro. Com filtro, só a prateleira escolhida, aberta.
 */
export function nbShelves(notebooks: StudyNotebook[], cats: string[], shut: string[] = [], filter = 'todos'): NbShelf[] {
  const list = [...notebooks].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const free = list.filter((n) => !n.cat || !cats.includes(n.cat));
  const make = (id: string, cat: string | null, name: string, items: StudyNotebook[]): NbShelf => ({ id, cat, name, open: filter === id || !shut.includes(id), items });
  const out = cats.map((c) => make(catId(c), c, c, list.filter((n) => n.cat === c)));
  const loose = free.filter((n) => !isCourseNotebook(n));
  const courses = free.filter(isCourseNotebook);
  if (loose.length) out.push(make(LOOSE, null, cats.length ? 'Sem categoria' : 'Anotações livres', loose));
  if (courses.length) out.push(make(COURSES, null, 'Dos cursos', courses));
  return filter === 'todos' ? out : out.filter((s) => s.id === filter);
}

/** Fichas de filtro: Todos e cada prateleira que tem notebook, com a contagem. Com uma prateleira só, não há o que filtrar. */
export function nbChips(shelves: NbShelf[]): { value: string; label: string; count: number }[] {
  const full = shelves.filter((s) => s.items.length);
  if (full.length < 2) return [];
  return [{ value: 'todos', label: 'Todos', count: full.reduce((n, s) => n + s.items.length, 0) }, ...full.map((s) => ({ value: s.id, label: s.name, count: s.items.length }))];
}

/** Nome digitado que já existe (sem ligar para maiúsculas) volta como está guardado. */
export const sameCat = (cats: string[], typed: string): string => cats.find((c) => c.toLowerCase() === typed.trim().toLowerCase()) ?? typed.trim();

type Part = { notebooks: StudyNotebook[]; nbCats: string[]; nbShut: string[] };

/** Renomeia a categoria; os notebooks vão junto. Nome vazio ou de outra categoria: nada muda. */
export function renameNbCat(s: Part, from: string, to: string): Part {
  const n = to.trim();
  if (!n || n === from || s.nbCats.some((c) => c !== from && c.toLowerCase() === n.toLowerCase())) return { notebooks: s.notebooks, nbCats: s.nbCats, nbShut: s.nbShut };
  return {
    notebooks: s.notebooks.map((x) => (x.cat === from ? { ...x, cat: n } : x)),
    nbCats: s.nbCats.map((c) => (c === from ? n : c)),
    nbShut: s.nbShut.map((c) => (c === catId(from) ? catId(n) : c)),
  };
}

/** Exclui só a categoria: os notebooks dela ficam sem categoria. */
export function removeNbCat(s: Part, name: string): Part {
  return {
    notebooks: s.notebooks.map((x) => (x.cat === name ? { ...x, cat: '' } : x)),
    nbCats: s.nbCats.filter((c) => c !== name),
    nbShut: s.nbShut.filter((c) => c !== catId(name)),
  };
}

/** "Pôr ou tirar notebooks": a categoria fica exatamente com `ids`. */
export function setNbItems(notebooks: StudyNotebook[], cat: string, ids: string[]): StudyNotebook[] {
  return notebooks.map((n) => (ids.includes(n.id) ? (n.cat === cat ? n : { ...n, cat }) : n.cat === cat ? { ...n, cat: '' } : n));
}
