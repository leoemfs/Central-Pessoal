import { test } from 'node:test';
import assert from 'node:assert/strict';
import { swipeAxis, swipeDirection } from './swipe.ts';

test('E45: arrastar para a esquerda vai ao próximo mês; para a direita, ao anterior', () => {
  assert.equal(swipeDirection(-90, 10), 1);
  assert.equal(swipeDirection(90, -5), -1);
});

test('E45: movimento curto ou de rolagem não troca o mês', () => {
  assert.equal(swipeDirection(-40, 0), 0);
  assert.equal(swipeDirection(-80, 120), 0);
});

test('E45: o eixo só é decidido depois de um pequeno movimento', () => {
  assert.equal(swipeAxis(3, 2), null);
  assert.equal(swipeAxis(20, 4), true);
  assert.equal(swipeAxis(4, 20), false);
});
