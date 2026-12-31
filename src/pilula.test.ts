import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abaMaisPerto, direcao, larguraEm, mola, naBarra, rolaNaPonta } from './pilula.ts';

// Três abas de larguras diferentes, com os meios em 50, 160 e 300.
const abas = [
  { c: 50, w: 90 },
  { c: 160, w: 120 },
  { c: 300, w: 150 },
];

test('ao soltar, vale a aba mais perto do meio da pílula', () => {
  assert.equal(abaMaisPerto(abas, 50), 0);
  assert.equal(abaMaisPerto(abas, 104), 0);
  assert.equal(abaMaisPerto(abas, 106), 1);
  assert.equal(abaMaisPerto(abas, 231), 2);
  assert.equal(abaMaisPerto(abas, 900), 2, 'passou da ponta: fica na última');
  assert.equal(abaMaisPerto(abas, -40), 0);
});

test('a largura muda aos poucos entre duas abas e não passa das pontas', () => {
  assert.equal(larguraEm(abas, 50), 90);
  assert.equal(larguraEm(abas, 105), 105);
  assert.equal(larguraEm(abas, 160), 120);
  assert.equal(larguraEm(abas, 10), 90);
  assert.equal(larguraEm(abas, 400), 150);
  assert.equal(larguraEm([{ c: 50, w: 90 }], 70), 90, 'uma aba só');
});

test('na ponta da barra, a pílula passa no máximo 6 px', () => {
  assert.equal(naBarra(abas, 200), 200);
  assert.equal(naBarra(abas, 0), 44);
  assert.equal(naBarra(abas, -500), 44);
  assert.equal(naBarra(abas, 1000), 306);
});

test('barra que rola: só anda com o dedo perto da ponta, e mais rápido quanto mais perto', () => {
  assert.equal(rolaNaPonta(200, 0, 400), 0);
  assert.ok(rolaNaPonta(10, 0, 400) < 0);
  assert.ok(rolaNaPonta(390, 0, 400) > 0);
  assert.ok(rolaNaPonta(398, 0, 400) > rolaNaPonta(370, 0, 400));
});

test('a mola chega na aba e para em menos de meio segundo', () => {
  let c = 50;
  let v = 0;
  for (let i = 0; i < 120; i++) [c, v] = mola(c, v, 300, 1 / 240, 420, 35);
  assert.ok(Math.abs(c - 300) < 1, `parou em ${c}`);
});

test('E102: na barra de baixo, a primeira direção clara decide: para cima é do menu, para o lado é da pílula', () => {
  assert.equal(direcao(3, 3), null, 'mexeu pouco: ainda não decidiu');
  assert.equal(direcao(2, 20), 'cima');
  assert.equal(direcao(-20, 12), 'lado');
  assert.equal(direcao(12, 12), 'lado', 'na diagonal exata, fica com a pílula');
  assert.equal(direcao(1, -20), null, 'para baixo não é gesto nenhum');
});
