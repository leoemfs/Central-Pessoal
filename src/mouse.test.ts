import assert from 'node:assert/strict';
import { test } from 'node:test';
import { paraMouse } from './mouse.ts';

test('com mouse, o verbo vira clicar; sem mouse, nada muda', () => {
  assert.equal(paraMouse('Nenhuma vaga. Toque no + para guardar.', true), 'Nenhuma vaga. Clique no + para guardar.');
  assert.equal(paraMouse('Escolha e toque em Começar.', true), 'Escolha e clique em Começar.');
  assert.equal(paraMouse('Toque no +', false), 'Toque no +');
});

test('"1 toque" e "um toque" não são o verbo', () => {
  assert.equal(paraMouse('Marcar com 1 toque em cada dia', true), 'Marcar com 1 toque em cada dia');
  assert.equal(paraMouse('Um toque e pronto', true), 'Um toque e pronto');
});

test('lista de pedaços: troca só nos textos', () => {
  assert.deepEqual(paraMouse(['Toque no ', 3, null], true), ['Clique no ', 3, null]);
});
