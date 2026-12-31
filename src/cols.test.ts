import assert from 'node:assert/strict';
import { test } from 'node:test';
import { groupHeads, placeCols, sinkLists, widen } from './cols.ts';

const card = (h: number) => ({ full: false, h });

test('cada cartão, em ordem, vai para a coluna mais curta', () => {
  const { spots, height } = placeCols([card(100), card(300), card(150)], 16);
  assert.deepEqual(spots, [{ col: 0, top: 0 }, { col: 1, top: 0 }, { col: 0, top: 116 }]);
  assert.equal(height, 300);
});

test('trocar a ordem em Personalizar troca os lugares', () => {
  const { spots } = placeCols([card(300), card(100), card(150)], 16);
  assert.deepEqual(spots.map((s) => s.col), [0, 1, 1]);
});

test('texto e apoio: cada um na sua coluna, na ordem da tela, sem olhar a altura', () => {
  const pin = (h: number, col: 0 | 1) => ({ full: false, h, pin: col });
  const { spots, height } = placeCols([pin(80, 1), pin(400, 0), pin(60, 0), pin(100, 1)], 16);
  assert.deepEqual(spots, [{ col: 1, top: 0 }, { col: 0, top: 0 }, { col: 0, top: 416 }, { col: 1, top: 96 }]);
  assert.equal(height, 476);
});

test('título ocupa a largura toda e recomeça as colunas embaixo da mais alta', () => {
  const { spots } = placeCols([card(100), card(200), { full: true, h: 20 }, card(50), card(50)], 10);
  assert.deepEqual(spots[2], { col: 'full', top: 210 });
  assert.deepEqual(spots.slice(3), [{ col: 0, top: 240 }, { col: 1, top: 240 }]);
});

test('mudar a altura não troca os cartões de lado', () => {
  const keep = placeCols([card(100), card(300), card(150)], 16).spots.map((s) => s.col);
  assert.deepEqual(placeCols([card(500), card(300), card(150)], 16, keep).spots.map((s) => s.col), keep);
});

test('cartão sozinho entre títulos fica na largura toda', () => {
  assert.deepEqual(widen([false]), [true]);
  assert.deepEqual(widen([false, false, true, false, true]), [false, false, true, true, true]);
  assert.deepEqual(widen([]), []);
});

test('nada na tela: altura zero', () => {
  assert.equal(placeCols([], 16).height, 0);
});

test('título e nota andam colados ao cartão seguinte', () => {
  assert.deepEqual(groupHeads([true, false, true, true, false, false, true]), [[0, 1], [2, 3, 4], [5], [6]]);
  assert.deepEqual(groupHeads([]), []);
});

test('E108: a lista comprida desce para baixo dos cartões pequenos do trecho dela', () => {
  assert.deepEqual(sinkLists([true, false, false], [true, false, false]), [1, 2, 0]);
  assert.deepEqual(sinkLists([false, true, false, true], [false, true, false, false]), [0, 2, 1, 3], 'não passa do próximo título');
  assert.deepEqual(sinkLists([false, true, false], [false, false, false]), [0, 1, 2], 'sem lista, nada muda');
});
