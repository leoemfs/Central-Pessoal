import test from 'node:test';
import assert from 'node:assert/strict';
import { NO_CAT, progressBadge, shelfChips, shelves, pctOf } from './biblioteca.ts';

const cols = [
  { id: 'c1', name: 'Idiomas', open: false, items: ['a', 'x'] },
  { id: 'c2', name: 'IA', open: true, items: [] },
];
const items = [{ key: 'a' }, { key: 'b' }, { key: 'c' }];

test('prateleiras: categorias na ordem e o resto em Sem categoria', () => {
  const s = shelves(cols, items);
  assert.deepEqual(s.map((x) => [x.id, x.items.map((i) => i.key)]), [['c1', ['a']], ['c2', []], [NO_CAT, ['b', 'c']]]);
  assert.equal(s[0].open, false);
  assert.equal(s[2].name, 'Sem categoria');
});

test('sem categorias: uma prateleira só, chamada Cursos', () => {
  const s = shelves([], items);
  assert.equal(s.length, 1);
  assert.equal(s[0].name, 'Cursos');
  assert.deepEqual(shelfChips([], items), [{ id: 'todas', name: 'Todas', count: 3 }]);
});

test('ficha escolhida mostra só a prateleira dela, aberta', () => {
  const s = shelves(cols, items, 'c1');
  assert.equal(s.length, 1);
  assert.equal(s[0].open, true);
  assert.deepEqual(shelves(cols, items, NO_CAT)[0].items.map((i) => i.key), ['b', 'c']);
});

test('fichas com contagem', () => {
  assert.deepEqual(shelfChips(cols, items).map((c) => `${c.name} ${c.count}`), ['Todas 3', 'Idiomas 1', 'IA 0', 'Sem categoria 2']);
});

test('progresso do cartão', () => {
  assert.equal(progressBadge(0, 10), 'Novo');
  assert.equal(progressBadge(3, 0), 'Novo');
  assert.equal(progressBadge(10, 10), 'Concluído');
  assert.equal(progressBadge(1, 3), '33%');
  assert.equal(pctOf(5, 4), 100);
});
