/**
 * M71a: Biblioteca de conteúdos, aba Cursos.
 * Cada categoria (as antigas coleções do M40, mesmos dados) é uma prateleira que recolhe e expande.
 * O que não está em nenhuma categoria fica na prateleira "Sem categoria", sempre por último.
 */
import type { StudyCollection } from './types.ts';
import { groupLibrary } from './colecoes.ts';

export const NO_CAT = 'sem-categoria';

export interface Shelf<T> {
  /** Id da categoria, ou `NO_CAT`. */
  id: string;
  name: string;
  open: boolean;
  /** A categoria de verdade (null na prateleira "Sem categoria"). */
  col: StudyCollection | null;
  items: T[];
}

/** Monta as prateleiras. `filter` é a ficha escolhida: 'todas', um id de categoria ou `NO_CAT`. Prateleira vazia só aparece quando é a escolhida. */
export function shelves<T extends { key: string }>(cols: StudyCollection[], items: T[], filter = 'todas'): Shelf<T>[] {
  const { groups, loose } = groupLibrary(cols, items);
  const all: Shelf<T>[] = groups.map((g) => ({ id: g.col.id, name: g.col.name, open: g.col.open, col: g.col, items: g.items }));
  if (loose.length) all.push({ id: NO_CAT, name: groups.length ? 'Sem categoria' : 'Cursos', open: true, col: null, items: loose });
  if (filter === 'todas') return all;
  return all.filter((s) => s.id === filter).map((s) => ({ ...s, open: true }));
}

/** Fichas de filtro: Todas, cada categoria e Sem categoria, com contagem. */
export function shelfChips<T extends { key: string }>(cols: StudyCollection[], items: T[]): { id: string; name: string; count: number }[] {
  const s = shelves(cols, items);
  const out = [{ id: 'todas', name: 'Todas', count: items.length }];
  for (const c of cols) out.push({ id: c.id, name: c.name, count: s.find((x) => x.id === c.id)?.items.length ?? 0 });
  const loose = s.find((x) => x.id === NO_CAT);
  if (loose && cols.length) out.push({ id: NO_CAT, name: 'Sem categoria', count: loose.items.length });
  return out;
}

/** Porcentagem estudada (0 a 100, inteira). */
export const pctOf = (done: number, total: number) => (total > 0 ? Math.round((Math.min(done, total) / total) * 100) : 0);

/** Selo do cartão: "Novo", "Concluído" ou a porcentagem. */
export function progressBadge(done: number, total: number): string {
  if (!total || !done) return 'Novo';
  if (done >= total) return 'Concluído';
  return `${pctOf(done, total)}%`;
}
