import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dragStarts, shouldClose } from './sheetDrag.ts';

test('puxar para baixo começa o gesto; para o lado ou para cima, não', () => {
  assert.equal(dragStarts(0, 4), 'wait');
  assert.equal(dragStarts(2, 12), 'drag');
  assert.equal(dragStarts(0, -6), 'cancel');
  assert.equal(dragStarts(20, 10), 'cancel');
});

test('fecha passando de 1/4 da altura ou com puxão rápido', () => {
  assert.equal(shouldClose(100, 800, 0.1), false);
  assert.equal(shouldClose(220, 800, 0.1), true);
  assert.equal(shouldClose(60, 800, 0.9), true);
  assert.equal(shouldClose(20, 800, 0.9), false);
  assert.equal(shouldClose(-50, 800, 2), false);
});
