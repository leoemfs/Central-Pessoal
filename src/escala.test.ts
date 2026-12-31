import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CABE_MIN, escalaQueCabe } from './escala.ts';

test('o que já cabe não muda de tamanho', () => {
  assert.equal(escalaQueCabe(120, () => 120), 1);
  assert.equal(escalaQueCabe(120, () => 80), 1);
});

test('valor comprido diminui só o necessário para caber', () => {
  const k = escalaQueCabe(113, (e) => Math.ceil(123 * e));
  assert.ok(k < 1 && k > 0.89, String(k));
  assert.ok(Math.ceil(123 * k) <= 113);
});

test('com parte que não diminui (margens da tabela), mede de novo até caber', () => {
  const largura = (e: number) => Math.ceil(320 * e + 30);
  const k = escalaQueCabe(307, largura);
  assert.ok(largura(k) <= 307, String(k));
});

test('nunca passa do menor tamanho, nem mexe em peça escondida', () => {
  assert.equal(escalaQueCabe(10, (e) => 500 * e), CABE_MIN);
  assert.equal(escalaQueCabe(10, (e) => 500 * e, 0.8), 0.8);
  assert.equal(escalaQueCabe(0, () => 500), 1);
});
