import test from 'node:test';
import assert from 'node:assert/strict';
import { normalize } from './data.ts';

test('E71: práticas em grade por padrão; a lista escolhida fica guardada', () => {
  const view = (settings: object) => normalize({ settings }).settings.practiceView;
  assert.equal(view({}), 'grade');
  assert.equal(view({ practiceView: 'outra' }), 'grade');
  assert.equal(view({ practiceView: 'lista' }), 'lista');
});

test('E71 parte 2: cada tela guarda a própria escolha; sem escolha, grade', () => {
  const asList = (settings: object) => normalize({ settings }).settings.asList;
  assert.deepEqual(asList({}), []);
  assert.deepEqual(asList({ asList: ['pessoas', 'outra', 3, 'pessoas'] }), ['pessoas']);
  assert.deepEqual(asList({ asList: 'pessoas' }), []);
});

test('E103: as telas novas da grade começam em lista; só entra o que é conhecido, sem repetir', () => {
  const asGrid = (settings: object) => normalize({ settings }).settings.asGrid;
  assert.deepEqual(asGrid({}), []);
  assert.deepEqual(asGrid({ asGrid: ['vagas', 'contas', 'metas', 7, 'contas'] }), ['contas', 'vagas']);
  assert.deepEqual(asGrid({ asGrid: 'contas' }), []);
});
