import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildMenu, fieldMenuSide, MENU_EDIT, MENU_SEARCH } from './menuItems.ts';

const ids = (m: { id: string }[]) => m.map((i) => i.id);

test('E41: tela sem ação não tem ⋮', () => {
  assert.deepEqual(buildMenu([], { editable: false, editing: false, search: 'Buscar em Finanças' }), []);
});

test('E41: Personalizar primeiro, ações da tela e a busca por último', () => {
  const m = buildMenu([{ id: 'pdf', label: 'Exportar em PDF' }], { editable: true, editing: false, search: 'Buscar em Estudos' });
  assert.deepEqual(ids(m), [MENU_EDIT, 'pdf', MENU_SEARCH]);
  assert.equal(m[2].search, true);
  assert.equal(m[0].label, 'Personalizar cartões');
});

test('E41: editando, a opção vira "Terminar de personalizar"', () => {
  const m = buildMenu([], { editable: true, editing: true, search: null });
  assert.deepEqual(ids(m), [MENU_EDIT]);
  assert.equal(m[0].label, 'Terminar de personalizar');
});

test('E41: busca própria da tela (Diário) aparece mesmo sem outras ações', () => {
  assert.deepEqual(ids(buildMenu([], { editable: false, editing: false, search: 'Buscar no diário', ownSearch: true })), [MENU_SEARCH]);
});

test('E99: a lista do campo abre embaixo; para cima só quando em cima cabe mais', () => {
  assert.deepEqual(fieldMenuSide({ top: 200, bottom: 250 }, 840, 8), { up: false, room: 576 }, 'cabe embaixo');
  assert.deepEqual(fieldMenuSide({ top: 410, bottom: 460 }, 840, 10), { up: true, room: 396 }, 'não cabe embaixo e em cima cabe mais');
  assert.deepEqual(fieldMenuSide({ top: 250, bottom: 300 }, 640, 12), { up: false, room: 326 }, 'não cabe em nenhum: fica no lado maior e rola');
  assert.equal(fieldMenuSide({ top: 410, bottom: 460 }, 840, 5).up, false, 'lista curta fica embaixo, mesmo com mais espaço em cima');
});
