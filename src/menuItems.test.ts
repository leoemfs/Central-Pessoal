import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildMenu, fieldMenuSide, fieldMenuWidth, MENU_EDIT, MENU_GUIDE, MENU_SEARCH } from './menuItems.ts';

const ids = (m: { id: string }[]) => m.map((i) => i.id);

test('E103: tela sem ação nenhuma tem Como usar e a busca', () => {
  const m = buildMenu([], { editable: false, editing: false, search: 'Buscar em Finanças', guide: 'Como usar Finanças' });
  assert.deepEqual(ids(m), [MENU_GUIDE, MENU_SEARCH]);
  assert.equal(m[0].label, 'Como usar Finanças');
});

test('E103: a tela que já tem o Como usar dela não repete', () => {
  const m = buildMenu([{ id: 'guia', label: 'Como usar o Início' }], { editable: false, editing: false, search: 'Buscar em tudo', guide: 'Como usar Início' });
  assert.deepEqual(m.map((i) => i.label), ['Como usar o Início', 'Buscar em tudo']);
});

test('E103: ordem única: jeito de ver, ações, Como usar, Ajustes, o que apaga e a busca', () => {
  const page = [{ id: 'guia-card', label: '' }, { id: 'excluir', label: '', danger: true }, { id: 'ajustes-modulo', label: '' }, { id: 'a', label: '' }, { id: 'vista', label: '' }, { id: 'b', label: '' }];
  assert.deepEqual(ids(buildMenu(page, { editable: true, editing: false, search: 'Buscar', guide: 'Como usar' })), [MENU_EDIT, 'vista', 'a', 'b', MENU_GUIDE, 'guia-card', 'ajustes-modulo', 'excluir', MENU_SEARCH]);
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

test('E99: a lista do campo abre embaixo; para cima só quando em cima cabe mais', () => {
  assert.deepEqual(fieldMenuSide({ top: 200, bottom: 250 }, 840, 8), { up: false, room: 576 }, 'cabe embaixo');
  assert.deepEqual(fieldMenuSide({ top: 410, bottom: 460 }, 840, 10), { up: true, room: 396 }, 'não cabe embaixo e em cima cabe mais');
  assert.deepEqual(fieldMenuSide({ top: 250, bottom: 300 }, 640, 12), { up: false, room: 326 }, 'não cabe em nenhum: fica no lado maior e rola');
  assert.equal(fieldMenuSide({ top: 410, bottom: 460 }, 840, 5).up, false, 'lista curta fica embaixo, mesmo com mais espaço em cima');
});

test('E99 parte 2: campo largo dá a largura à lista; campo estreito deixa a lista crescer para o lado que tem espaço', () => {
  assert.deepEqual(fieldMenuWidth({ left: 20, right: 392 }, 412), { left: 20, width: 372 }, 'campo largo: a mesma largura');
  assert.deepEqual(fieldMenuWidth({ left: 20, right: 200 }, 412), { left: 20, width: 'max-content', minWidth: 180, maxWidth: 280 }, 'estreito à esquerda cresce para a direita');
  assert.deepEqual(fieldMenuWidth({ left: 212, right: 392 }, 412), { right: 20, width: 'max-content', minWidth: 180, maxWidth: 280 }, 'estreito à direita cresce para a esquerda');
  assert.equal(fieldMenuWidth({ left: 200, right: 280 }, 290).maxWidth, 274, 'nunca passa da tela');
});
