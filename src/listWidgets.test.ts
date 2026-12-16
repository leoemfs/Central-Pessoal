import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyData, normalize } from './data.ts';
import { DEFAULT_LIST_CATEGORIES, newItem, newList } from './lists.ts';
import { homeGrid } from './homeCards.ts';
import { slot } from './widgetGrid.ts';
import {
  addToList, isListWidget, listIdOf, listView, listWidgetId, quickListCategory, quickListOptions, quickNewList, quickToList, removeFromList, undoQuickNewList, widgetLists,
} from './listWidgets.ts';
import type { AppData, UserList } from './types.ts';

const list = (id: string, categoryId: string, items: [string, boolean][] = []): UserList => ({
  ...newList(id, categoryId),
  id,
  items: items.map(([text, done], k) => newItem({ id: `${id}-${k}`, text, done })),
});

const base = (): AppData => {
  const d = emptyData();
  return {
    ...d,
    listCategories: [...DEFAULT_LIST_CATEGORIES],
    lists: [list('Mercado', 'lc-mercado', [['Café', true], ['Leite', false], ['Arroz', true], ['Tomate', false]]), list('Bolo', 'lc-receitas'), list('Viagem', 'lc-viagem')],
  };
};

test('id do widget de lista vai e volta', () => {
  assert.equal(listWidgetId('abc'), 'lista:abc');
  assert.ok(isListWidget('lista:abc'));
  assert.ok(!isListWidget('lista:'));
  assert.ok(!isListWidget('listas'));
  assert.equal(listIdOf('lista:abc'), 'abc');
});

test('receitas não viram widget nem destino do Anotar', () => {
  assert.deepEqual(widgetLists(base()).map((l) => l.id), ['Mercado', 'Viagem']);
});

test('listView: os que faltam primeiro, marcados no fim, contagem e lista completa', () => {
  const l = base().lists[0];
  const v = listView(l, 3);
  assert.deepEqual(v.items.map((i) => i.text), ['Leite', 'Tomate', 'Café']);
  assert.equal(v.done, 2);
  assert.equal(v.total, 4);
  assert.equal(v.complete, false);
  assert.equal(listView({ ...l, items: l.items.map((i) => ({ ...i, done: true })) }, 2).complete, true);
  assert.equal(listView({ ...l, items: [] }, 2).complete, false);
});

test('Anotar › Lista: o item entra, a lista vira a última e Desfazer tira o item', () => {
  const d = base();
  const r = quickToList(d, 'Viagem', '  protetor  solar ', 'x1');
  const v = r.lists.find((l) => l.id === 'Viagem')!;
  assert.deepEqual(v.items.map((i) => i.text), ['Protetor solar']);
  assert.equal(r.settings.lastQuickList, 'Viagem');
  assert.equal(removeFromList(r, 'Viagem', 'x1').lists.find((l) => l.id === 'Viagem')!.items.length, 0);
  assert.equal(quickToList(d, 'Viagem', '   ', 'x2'), d);
  assert.equal(quickToList(d, 'nao-existe', 'oi', 'x3'), d);
});

test('no mercado o item entra ligado a um produto de Preços', () => {
  const r = addToList(base(), 'Mercado', 'pilhas AA', 'p1');
  const it = r.lists[0].items.find((i) => i.id === 'p1')!;
  assert.ok(it.productId);
  assert.ok(r.products.some((p) => p.id === it.productId));
});

test('"Salvar em": a última lista vem primeiro e marcada', () => {
  const d = base();
  assert.deepEqual(quickListOptions(d).map((o) => [o.list.id, o.last]), [['Mercado', false], ['Viagem', false]]);
  const r = { ...d, settings: { ...d.settings, lastQuickList: 'Viagem' } };
  assert.deepEqual(quickListOptions(r).map((o) => [o.list.id, o.last]), [['Viagem', true], ['Mercado', false]]);
});

test('+ Nova lista: cria com a linha dentro; Desfazer apaga e devolve a última de antes', () => {
  const d = { ...base(), settings: { ...base().settings, lastQuickList: 'Mercado' } };
  assert.equal(quickListCategory(d), 'lc-mercado');
  assert.equal(quickListCategory(base()), 'lc-viagem');
  const r = quickNewList(d, 'farmácia', 'dipirona', 'L1', 'i1', '2026-12-16T10:00:00Z');
  const l = r.lists.find((x) => x.id === 'L1')!;
  assert.equal(l.name, 'Farmácia');
  assert.equal(l.items[0].text, 'Dipirona');
  assert.equal(r.settings.lastQuickList, 'L1');
  const u = undoQuickNewList(r, 'L1', 'Mercado');
  assert.ok(!u.lists.some((x) => x.id === 'L1'));
  assert.equal(u.settings.lastQuickList, 'Mercado');
  assert.equal(quickNewList(d, '  ', 'x', 'L2', 'i2', ''), d);
});

test('a grade do Início guarda os widgets de lista e o backup guarda a última lista', () => {
  const g = homeGrid([slot('lista:Mercado', 'M'), slot('nao-existe', 'M')], undefined);
  assert.deepEqual(g.map((s) => s.widgets[0]), ['lista:Mercado']);
  assert.equal(normalize({}).settings.lastQuickList, null);
  assert.equal(normalize({ settings: { lastQuickList: 'abc' } }).settings.lastQuickList, 'abc');
});
