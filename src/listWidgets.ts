/**
 * Widgets de lista (16/12, Leonardo: "só temos de notas"; prévia simples https://claude.ai/artifact/X2bTG7guZMbfWoyiPx4DrM).
 * - Um widget por lista no Início (id `lista:<id da lista>`): itens para marcar ali mesmo e "+ Adicionar item".
 *   Os marcados vão para o fim; tudo marcado mostra "Lista completa". Receitas ficam de fora (não são de marcar).
 * - Widget Anotar › Lista: a linha vira item da lista escolhida no "Salvar em" (a última usada vem marcada) ou de uma lista nova.
 */
import type { AppData, ListItem, UserList } from './types.ts';
import { addItemFromText, kindOf, newItem, newList } from './lists.ts';

export const LIST_WIDGET = 'lista:';
export const listWidgetId = (listId: string) => `${LIST_WIDGET}${listId}`;
export const isListWidget = (id: string) => id.startsWith(LIST_WIDGET) && id.length > LIST_WIDGET.length;
export const listIdOf = (widgetId: string) => (isListWidget(widgetId) ? widgetId.slice(LIST_WIDGET.length) : '');

/** Listas que podem virar widget ou receber itens do Anotar (todas menos as receitas). */
export const widgetLists = (d: Pick<AppData, 'lists' | 'listCategories'>): UserList[] => d.lists.filter((l) => kindOf(d, l) !== 'receita');

/** O que o widget mostra: os que faltam primeiro, os marcados no fim; `max` itens no máximo. */
export function listView(l: UserList, max: number): { items: ListItem[]; done: number; total: number; complete: boolean } {
  const done = l.items.filter((i) => i.done).length;
  const total = l.items.length;
  const items = [...l.items.filter((i) => !i.done), ...l.items.filter((i) => i.done)].slice(0, Math.max(0, max));
  return { items, done, total, complete: total > 0 && done === total };
}

const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** Põe um item na lista (no mercado, ligado a um produto de Preços, como no módulo). Texto vazio ou lista que não existe: nada muda. */
export function addToList(d: AppData, listId: string, text: string, itemId: string): AppData {
  const t = text.trim().replace(/\s+/g, ' ');
  const l = d.lists.find((x) => x.id === listId);
  if (!t || !l) return d;
  if (kindOf(d, l) === 'mercado') return addItemFromText(listId, t, { id: itemId })(d);
  return { ...d, lists: d.lists.map((x) => (x.id === listId ? { ...x, items: [...x.items, newItem({ id: itemId, text: cap(t) })] } : x)) };
}

/** Desfazer: o item sai da lista. */
export const removeFromList = (d: AppData, listId: string, itemId: string): AppData => ({
  ...d,
  lists: d.lists.map((l) => (l.id === listId ? { ...l, items: l.items.filter((i) => i.id !== itemId) } : l)),
});

/** Anotar › Lista: a linha vai para a lista e ela vira a "última". */
export function quickToList(d: AppData, listId: string, text: string, itemId: string): AppData {
  const next = addToList(d, listId, text, itemId);
  return next === d ? d : { ...next, settings: { ...next.settings, lastQuickList: listId } };
}

/** "Salvar em": a última lista usada primeiro (marcada), depois as outras na ordem do módulo. */
export function quickListOptions(d: AppData): { list: UserList; last: boolean }[] {
  const ls = widgetLists(d);
  const last = ls.find((l) => l.id === d.settings.lastQuickList);
  return [...(last ? [last] : []), ...ls.filter((l) => l !== last)].map((list) => ({ list, last: list === last }));
}

/** Categoria da lista nova do Anotar: a da última lista usada, senão a primeira de checklist, senão a primeira que não é receita. */
export function quickListCategory(d: AppData): string {
  const last = d.lists.find((l) => l.id === d.settings.lastQuickList);
  if (last && kindOf(d, last) !== 'receita') return last.categoryId;
  const c = d.listCategories.find((x) => x.kind === 'checklist') ?? d.listCategories.find((x) => x.kind !== 'receita') ?? d.listCategories[0];
  return c?.id ?? '';
}

/** "+ Nova lista": cria a lista com o nome dado e já põe a linha nela. Nome vazio não cria. */
export function quickNewList(d: AppData, name: string, text: string, listId: string, itemId: string, now: string): AppData {
  const n = name.trim().replace(/\s+/g, ' ');
  if (!n) return d;
  const l: UserList = { ...newList(cap(n), quickListCategory(d)), id: listId, createdAt: now };
  return quickToList({ ...d, lists: [...d.lists, l] }, listId, text, itemId);
}

/** Desfazer da lista nova: a lista some e a "última" volta a ser a de antes. */
export const undoQuickNewList = (d: AppData, listId: string, prevLast: string | null): AppData => ({
  ...d,
  lists: d.lists.filter((l) => l.id !== listId),
  settings: { ...d.settings, lastQuickList: prevLast },
});
