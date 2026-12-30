/**
 * E98 parte 1: regras puras da janela única de categorias (`src/Categorias.tsx`), iguais em todos os módulos.
 * Cada módulo continua dono do que acontece com o que está dentro (livros, notas, listas…).
 */
type Named = { id: string; name: string };

const low = (s: string) => s.trim().toLowerCase();

/** A categoria que já tem esse nome (sem ligar para maiúsculas), fora a que está sendo renomeada. */
export const nameOwner = <T extends Named>(rows: T[], name: string, but?: string): T | undefined => rows.find((r) => r.id !== but && low(r.name) === low(name));

/** Sobe (-1) ou desce (1) uma casa. Na ponta, nada muda. */
export function moveOne<T>(list: T[], i: number, dir: -1 | 1): T[] {
  const j = i + dir;
  if (i < 0 || i >= list.length || j < 0 || j >= list.length) return list;
  const out = [...list];
  [out[i], out[j]] = [out[j], out[i]];
  return out;
}

/** O mesmo, para listas de itens com `id`. */
export const moveById = <T extends { id: string }>(list: T[], id: string, dir: -1 | 1): T[] => moveOne(list, list.findIndex((x) => x.id === id), dir);

/** Fichas de um campo Categoria: "Sem categoria", as que existem e a recém-criada, que só é guardada ao salvar. */
export const nameOptions = (cats: string[], value: string) => ['', ...cats, ...(value && !cats.includes(value) ? [value] : [])].map((c) => ({ value: c, label: c || 'Sem categoria' }));

/** "1 livro", "3 livros" ou "vazia". */
export const countLabel = (n: number, one: string, many: string) => (n ? `${n} ${n === 1 ? one : many}` : 'vazia');
