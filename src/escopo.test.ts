import test from 'node:test';
import assert from 'node:assert/strict';
import { eventScopes, expenseScopes, incomeScopes } from './escopo.ts';
import type { Expense } from './types.ts';

const despesa = (x: Partial<Expense>) => ({ id: 'e1', description: 'Conta', amount: 100, kind: 'fixa', ...x }) as Expense;

test('compromisso: só este dia (com a data) ou este e os próximos', () => {
  const o = eventScopes('2026-12-30', false);
  assert.deepEqual(o.map((x) => x.id), ['one', 'next']);
  assert.equal(o[0].end, '30/12');
});

test('compromisso com a repetição mudada: só vale daqui para frente', () => {
  assert.deepEqual(eventScopes('2026-12-30', true).map((x) => x.id), ['next']);
});

test('as opções vão do menor alcance para o maior (a última é a vermelha ao excluir)', () => {
  assert.deepEqual(incomeScopes(true).map((x) => x.id), ['one', 'next']);
  for (const kind of ['fixa', 'parcelada'] as const) assert.deepEqual(expenseScopes(despesa({ kind }), true).map((x) => x.id), ['one', 'next', 'all']);
});

test('excluir tudo avisa que o histórico ou a compra inteira some', () => {
  assert.match(expenseScopes(despesa({ kind: 'fixa' }), true)[2].sub!, /histórico/);
  assert.match(expenseScopes(despesa({ kind: 'parcelada', installment: 3, installments: 10 }), true)[2].sub!, /compra inteira/);
});

test('parcelada mostra qual parcela é e até onde vai', () => {
  const o = expenseScopes(despesa({ kind: 'parcelada', installment: 3, installments: 10 }), false);
  assert.equal(o[0].end, '03/10');
  assert.equal(o[1].end, 'até 10');
});
