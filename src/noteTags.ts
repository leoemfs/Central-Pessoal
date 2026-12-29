/**
 * M92: etiquetas das notas e ideias. Uma lista só (`settings.noteTags`), e a nota pode ter várias (`tags`).
 * `category` continua gravada como cópia da primeira etiqueta: é o que um aparelho com o app antigo lê e muda.
 * Arquivo à parte (sem dependências) para o `sanitize.ts`.
 */
import type { Note } from './types.ts';

export const DEFAULT_NOTE_TAGS = ['Inspiração', 'Ideia solta', 'Lembrete', 'Trabalho', 'App', 'Pessoal', 'Casa'];
/** Listas de antes do M92 (só para trazer os dados antigos). */
const OLD_CATEGORIES = ['Inspiração', 'Ideia solta', 'Lembrete', 'Trabalho'];
const OLD_IDEA_TAGS = ['App', 'Pessoal', 'Trabalho', 'Casa'];

export const sameTag = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

/** Lista de nomes limpa: sem vazios, sem repetidos (ignorando maiúsculas), até 30 caracteres. */
export function cleanNames(raw: unknown, fallback: string[]): string[] {
  if (!Array.isArray(raw)) return [...fallback];
  const out: string[] = [];
  for (const x of raw) {
    if (typeof x !== 'string') continue;
    const name = x.trim().slice(0, 30);
    if (name && !out.some((o) => sameTag(o, name))) out.push(name);
  }
  return out;
}

/** Os dois campos da nota andam sempre juntos. */
export const withTags = (tags: string[]): Pick<Note, 'tags' | 'category'> => ({ tags, category: tags[0] ?? '' });

/**
 * Etiquetas de uma nota vinda do aparelho, de um backup ou da nuvem.
 * Nota de antes do M92: a categoria vira a primeira etiqueta.
 * `category` diferente da primeira etiqueta: um aparelho com o app antigo trocou (ou tirou) a categoria; vale a troca,
 * e as outras etiquetas continuam.
 */
export function fixTags(rawTags: unknown, rawCategory: unknown): Pick<Note, 'tags' | 'category'> {
  const tags = cleanNames(rawTags, []);
  if (typeof rawCategory !== 'string') return withTags(tags);
  const category = rawCategory.trim().slice(0, 30);
  if (category === (tags[0] ?? '')) return withTags(tags);
  return withTags(cleanNames([category, ...tags.slice(1)], []));
}

/** A lista de etiquetas guardada. Antes do M92 eram duas (categorias das notas e etiquetas das ideias): viram uma. */
export function fixTagNames(settings: Record<string, unknown>): string[] {
  if (Array.isArray(settings.noteTags)) return cleanNames(settings.noteTags, []);
  return cleanNames([...cleanNames(settings.noteCategories, OLD_CATEGORIES), ...cleanNames(settings.ideaTags, OLD_IDEA_TAGS)], []);
}

/** Etiqueta usada numa nota e que não está na lista (veio de outro aparelho) entra nela; a escrita da lista vale. */
export function joinTags(names: string[], notes: Note[]): { names: string[]; notes: Note[] } {
  const all = [...names];
  const out = notes.map((n) => {
    const tags = n.tags.map((t) => {
      const known = all.find((x) => sameTag(x, t));
      if (!known) all.push(t);
      return known ?? t;
    });
    return tags.every((t, i) => t === n.tags[i]) ? n : { ...n, ...withTags(tags) };
  });
  return { names: all, notes: out };
}

/** Põe ou tira uma etiqueta (a nova entra no fim). */
export function putTag(n: Note, tag: string, on: boolean): Pick<Note, 'tags' | 'category'> {
  const rest = n.tags.filter((t) => t !== tag);
  return withTags(on ? (rest.length === n.tags.length ? [...rest, tag] : n.tags) : rest);
}

/** Quantas notas (ou ideias) à vista há em cada etiqueta. */
export function tagCounts(notes: Note[], kind: Note['kind']): Record<string, number> {
  const out: Record<string, number> = {};
  for (const n of notes) if (n.kind === kind && !n.archived) for (const t of n.tags) out[t] = (out[t] ?? 0) + 1;
  return out;
}

/** Fichas do filtro: primeiro as que têm algo nesta tela, depois as vazias (a lista é uma só para Notas e Ideias). */
export const tagChips = (names: string[], counts: Record<string, number>): string[] => [...names.filter((t) => counts[t]), ...names.filter((t) => !counts[t])];

/** Apagar uma etiqueta tira ela das notas e ideias (arquivadas também). */
export const dropTag = (notes: Note[], name: string): Note[] => notes.map((n) => (n.tags.includes(name) ? { ...n, ...putTag(n, name, false) } : n));

/** Renomear uma etiqueta leva as notas junto, no mesmo lugar. */
export const renameTag = (notes: Note[], from: string, to: string): Note[] =>
  notes.map((n) => (n.tags.includes(from) ? { ...n, ...withTags(n.tags.map((t) => (t === from ? to : t))) } : n));
