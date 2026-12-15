import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addWidget, gridFromLayout, moveSlot, normalizeGrid, removeSlot, removeWidget, resolveGrid, setSize, shownSize, slot, toAdd, toggleColor, widgetTone, type WidgetInfo } from './widgetGrid.ts';

const W: WidgetInfo[] = [
  { id: 'humor', label: 'Humor', mod: 'diario' },
  { id: 'agenda', label: 'Agenda', mod: 'agenda', size: 'G' },
  { id: 'mes', label: 'Mês', mod: 'financas' },
  { id: 'dia', label: 'Seu dia' },
];

test('E81: sem nada salvo, a grade sai do layout antigo (ordem e ocultos), no tamanho padrão', () => {
  const g = gridFromLayout(W, { order: ['mes', 'agenda', 'dia'], hidden: ['dia'] });
  assert.deepEqual(g.map((s) => s.widgets[0]), ['mes', 'agenda', 'humor']);
  assert.deepEqual(g.map((s) => s.tamanho), ['M', 'G', 'M']);
  assert.ok(g.every((s) => !s.semCor && !s.girar));
});

test('E81: normalize lê o backup e descarta o estragado; nada salvo dá nulo', () => {
  assert.equal(normalizeGrid(undefined), null);
  assert.equal(normalizeGrid({}), null);
  const g = normalizeGrid([{ tamanho: 'X', widgets: ['a', 7] }, { widgets: [] }, 'x', { tamanho: 'P', semCor: true, widgets: ['a', 'b'], girar: true }]);
  assert.deepEqual(g, [
    { tamanho: 'M', semCor: false, widgets: ['a'], girar: false },
    { tamanho: 'P', semCor: true, widgets: ['b'], girar: true },
  ]);
});

test('E81: grade salva perde widgets que não existem mais', () => {
  const g = resolveGrid(W, [slot('atalhos'), slot('mes', 'P')], undefined);
  assert.deepEqual(g, [slot('mes', 'P')]);
  assert.deepEqual(resolveGrid(W, [], undefined), []);
});

test('E81: mover, tirar, tamanho e sem cor', () => {
  const g = [slot('a'), slot('b'), slot('c')];
  assert.deepEqual(moveSlot(g, 0, 2).map((s) => s.widgets[0]), ['b', 'c', 'a']);
  assert.deepEqual(moveSlot(g, 2, 0).map((s) => s.widgets[0]), ['c', 'a', 'b']);
  assert.deepEqual(removeSlot(g, 1).map((s) => s.widgets[0]), ['a', 'c']);
  assert.equal(setSize(g, 1, 'P')[1].tamanho, 'P');
  assert.equal(toggleColor(toggleColor(g, 0), 0)[0].semCor, false);
  assert.equal(toggleColor(g, 0)[0].semCor, true);
});

test('E81: adicionar não repete; sem lugar vai para o fim', () => {
  const g = [slot('a'), slot('b')];
  assert.deepEqual(addWidget(g, 'c', 'P').map((s) => [s.widgets[0], s.tamanho]), [['a', 'M'], ['b', 'M'], ['c', 'P']]);
  assert.deepEqual(addWidget(g, 'c', 'M', 0).map((s) => s.widgets[0]), ['c', 'a', 'b']);
  assert.equal(addWidget(g, 'a', 'P'), g);
  assert.deepEqual(addWidget(g, 'a', 'M', 2).map((s) => s.widgets[0]), ['b', 'a']);
  assert.deepEqual(removeWidget(g, 'a').map((s) => s.widgets[0]), ['b']);
});

test('E81: "+ Adicionar widget" agrupa por módulo, na ordem dos módulos, Geral primeiro', () => {
  const groups = toAdd(W, [slot('humor')], ['financas', 'agenda', 'diario']);
  assert.deepEqual(groups.map((g) => g.mod), ['', 'financas', 'agenda']);
  assert.deepEqual(groups[0].widgets.map((w) => w.id), ['dia']);
});

test('E81: cor pelo tema — Colorido e Flat no módulo, Monocromático no destaque, sem cor = padrão', () => {
  assert.equal(widgetTone('financas', false, 'cores', 'classico'), 'financas');
  assert.equal(widgetTone('financas', false, 'mono', 'flat'), 'financas');
  assert.equal(widgetTone('financas', false, 'mono', 'classico'), 'destaque');
  assert.equal(widgetTone(undefined, false, 'cores', 'classico'), 'destaque');
  assert.equal(widgetTone('financas', true, 'cores', 'classico'), null);
});

test('E81: tamanho na tela — sem a versão escolhida, o maior que o widget tem; cartão antigo só G', () => {
  assert.equal(shownSize('P', ['G']), 'G');
  assert.equal(shownSize('M', ['G']), 'G');
  assert.equal(shownSize('P', ['P', 'M', 'G']), 'P');
  assert.equal(shownSize('G', ['P', 'M']), 'M');
});
