import test from 'node:test';
import assert from 'node:assert/strict';
import { eventScopes, expenseScopes, incomeScopes, taskDeleteScopes, taskDueScopes } from './escopo.ts';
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

test('tarefa: mudar o prazo diz a data da próxima e o ritmo novo', () => {
  const o = taskDueScopes('2020-02-05', 'mes', '2020-01-08');
  assert.deepEqual(o.map((x) => x.id), ['one', 'next']);
  assert.equal(o[0].sub, 'A próxima volta para 5 de fevereiro');
  assert.equal(o[1].sub, 'Passa a ser todo dia 8');
  assert.equal(taskDueScopes(null, 'mes', '2020-01-08')[0].sub, 'É a última vez');
});

test('tarefa: excluir diz para onde a próxima pula e que as concluídas ficam', () => {
  const o = taskDeleteScopes('2020-02-05');
  assert.deepEqual(o.map((x) => x.id), ['one', 'next']);
  assert.equal(o[0].sub, 'A próxima fica para 5 de fevereiro');
  assert.match(o[1].sub!, /concluídas ficam/);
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
