import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ehCelular, ehTablet } from './toque.ts';

test('tablet é tela grande usada com o dedo, em pé ou deitado', () => {
  assert.equal(ehTablet(true, 820, 1180), true);
  assert.equal(ehTablet(true, 1180, 820), true);
});

test('celular (também deitado) e computador com mouse ficam de fora', () => {
  assert.equal(ehTablet(true, 412, 915), false);
  assert.equal(ehTablet(true, 915, 412), false);
  assert.equal(ehTablet(false, 1440, 900), false);
});

test('E105: celular é a tela pequena usada com o dedo, em pé ou deitada; nunca junto com o tablet', () => {
  for (const [l, a] of [[360, 740], [412, 915], [915, 412], [402, 874]] as const) {
    assert.equal(ehCelular(true, l, a), true);
    assert.equal(ehTablet(true, l, a), false);
  }
  assert.equal(ehCelular(true, 820, 1180), false);
  assert.equal(ehCelular(false, 412, 915), false);
});
